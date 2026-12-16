import base64
import io
from pathlib import Path

import pytest
import qrcode
import qrcode.image.svg
from fastapi.testclient import TestClient
from mtools.bootstrap.app import create_app
from mtools.bootstrap.config import Settings
from mtools.bootstrap.tools import assemble_tools
from mtools.contracts.models import AppError
from mtools.tools.tool_authenticator.qr_support import decode, open_image
from mtools.tools.tool_authenticator.schemas import AuthParameters
from mtools.tools.tool_authenticator.service import AuthenticatorService, generate_code, parse_uri

URI = "otpauth://totp/Test:fixture?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=Test&digits=8"


def test_explicit_authenticator_directory(tmp_path: Path) -> None:
    shared = tmp_path / "shared"
    AuthenticatorService(shared).execute(AuthParameters(action="add", uri=URI))
    registry = assemble_tools(
        Settings(data_dir=tmp_path / "general", authenticator_data_dir=shared)
    )
    result = registry.require("authenticator", "manage")(AuthParameters())
    assert len(result.model_dump()["items"]) == 1
    assert (shared / "authenticator/accounts.sqlite3").exists()
    assert not (tmp_path / "general/authenticator/accounts.sqlite3").exists()


def svg_fixture() -> bytes:
    image = qrcode.make(URI, image_factory=qrcode.image.svg.SvgPathImage)
    buffer = io.BytesIO()
    image.save(buffer)
    return buffer.getvalue()


def test_svg_and_png() -> None:
    assert decode(open_image(svg_fixture()))[0].data.decode() == URI
    buffer = io.BytesIO()
    qrcode.make(URI).save(buffer)
    assert decode(open_image(buffer.getvalue()))[0].data.decode() == URI


@pytest.mark.parametrize(
    "svg",
    [
        "<!DOCTYPE svg><svg/>",
        '<svg xmlns="http://www.w3.org/2000/svg"><image href="file:///secret"/></svg>',
        '<svg xmlns="http://www.w3.org/2000/svg"><use href="https://example.org/a"/></svg>',
        '<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>',
    ],
)
def test_external_svg_rejected(svg: str) -> None:
    with pytest.raises(ValueError):
        open_image(svg.encode())


@pytest.mark.parametrize(
    ("timestamp", "expected"),
    [
        (59, "94287082"),
        (1111111109, "07081804"),
        (1111111111, "14050471"),
        (1234567890, "89005924"),
        (2000000000, "69279037"),
        (20000000000, "65353130"),
    ],
)
def test_rfc6238(timestamp: int, expected: str) -> None:
    assert generate_code(parse_uri(URI), timestamp)[0] == expected


@pytest.mark.parametrize(
    ("algorithm", "secret", "expected"),
    [
        ("SHA256", b"12345678901234567890123456789012", "46119246"),
        ("SHA512", b"1234567890123456789012345678901234567890123456789012345678901234", "90693936"),
    ],
)
def test_other_algorithms(algorithm: str, secret: bytes, expected: str) -> None:
    encoded = base64.b32encode(secret).decode()
    config = parse_uri(f"otpauth://totp/Fixture?secret={encoded}&digits=8&algorithm={algorithm}")
    assert generate_code(config, 59)[0] == expected


@pytest.mark.parametrize(
    "uri",
    [
        "otpauth://hotp/Fixture?secret=JBSWY3DPEHPK3PXP",
        "otpauth://totp/Fixture?secret=invalid!",
        URI + "&period=0",
        URI + "&algorithm=MD5",
        URI + "&secret=JBSWY3DPEHPK3PXP",
    ],
)
def test_invalid_uri(uri: str) -> None:
    with pytest.raises(ValueError):
        parse_uri(uri)


def test_management_and_encryption(tmp_path: Path) -> None:
    service = AuthenticatorService(tmp_path)
    account = service.execute(
        AuthParameters(
            action="scan", image_base64=base64.b64encode(svg_fixture()).decode(), remark="中文账户"
        )
    )
    assert len(service.execute(AuthParameters()).items) == 1
    code = service.execute(AuthParameters(action="code", account_id=account.account_id))
    assert len(code.code) == 8 and code.remaining > 0
    assert b"GEZDGNBV" not in service.path.read_bytes()
    service.execute(AuthParameters(action="rename", account_id=account.account_id, remark="新备注"))
    assert service.execute(AuthParameters()).items[0].remark == "新备注"
    service.execute(AuthParameters(action="delete", account_id=account.account_id))
    assert not service.execute(AuthParameters()).items
    with pytest.raises(AppError):
        service.execute(AuthParameters(action="code", account_id=account.account_id))


def test_http_and_disabled(tmp_path: Path) -> None:
    with TestClient(create_app(Settings(data_dir=tmp_path)), base_url="http://localhost") as client:
        token = client.post("/api/v1/session", headers={"Origin": "http://localhost:8000"}).json()[
            "csrf_token"
        ]
        url = "/api/v1/tools/authenticator/operations/manage/execute"
        response = client.post(
            url,
            headers={"X-CSRF-Token": token, "Origin": "http://localhost:8000"},
            json={"parameters": {"action": "list"}},
        )
        assert response.status_code == 200, response.text
        assert response.json()["items"] == []
    with TestClient(
        create_app(Settings(data_dir=tmp_path, disabled_tools=["authenticator"])),
        base_url="http://localhost",
    ) as client:
        token = client.post("/api/v1/session", headers={"Origin": "http://localhost:8000"}).json()[
            "csrf_token"
        ]
        response = client.post(
            url,
            headers={"X-CSRF-Token": token, "Origin": "http://localhost:8000"},
            json={"parameters": {"action": "list"}},
        )
        assert response.status_code == 503
