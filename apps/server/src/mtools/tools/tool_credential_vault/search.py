import unicodedata
from collections.abc import Iterable

from mtools.tools.tool_credential_vault.schemas import Credential


def normalize(value: str) -> str:
    return unicodedata.normalize("NFKC", value).casefold()


def grams(value: str) -> set[str]:
    return {
        value[i : i + n]
        for n in range(1, min(3, len(value)) + 1)
        for i in range(len(value) - n + 1)
    }


class SearchIndex:
    """仅在解锁内存中维护标题/描述 n-gram 倒排索引，不保存凭据正文。"""

    def __init__(self) -> None:
        self.entries: dict[str, Credential] = {}
        self.texts: dict[str, tuple[str, str]] = {}
        self.sources: dict[str, tuple[str, str]] = {}
        self.postings: dict[str, set[str]] = {}
        self.order: dict[str, int] = {}
        self.ordered_ids: list[str] = []

    def clear(self) -> None:
        self.entries.clear()
        self.texts.clear()
        self.sources.clear()
        self.postings.clear()
        self.order.clear()
        self.ordered_ids.clear()

    def remove(self, record_id: str) -> None:
        text = self.texts.pop(record_id, None)
        if text:
            for gram in grams(text[0]) | grams(text[1]):
                ids = self.postings[gram]
                ids.discard(record_id)
                if not ids:
                    del self.postings[gram]
        self.entries.pop(record_id, None)
        self.sources.pop(record_id, None)

    def put(self, record: Credential, source: tuple[str, str]) -> None:
        self.remove(record.id)
        metadata = record.model_copy(update={"content": ""})
        text = (normalize(metadata.title), normalize(metadata.description))
        self.entries[record.id] = metadata
        self.texts[record.id] = text
        self.sources[record.id] = source
        for gram in grams(text[0]) | grams(text[1]):
            self.postings.setdefault(gram, set()).add(record.id)

    def reorder(self, ids: Iterable[str]) -> None:
        self.ordered_ids = list(ids)
        self.order = {record_id: i for i, record_id in enumerate(self.ordered_ids)}
        for record_id in self.entries.keys() - self.order.keys():
            self.remove(record_id)

    def find(self, query: str) -> list[str]:
        query = normalize(query.strip())
        if not query:
            return self.ordered_ids
        width = min(3, len(query))
        parts = {query[i : i + width] for i in range(len(query) - width + 1)}
        candidates = sorted((self.postings.get(part, set()) for part in parts), key=len)
        if not candidates or not candidates[0]:
            return []
        matches = candidates[0].intersection(*candidates[1:])
        return sorted(
            (
                record_id
                for record_id in matches
                if any(query in text for text in self.texts[record_id])
            ),
            key=self.order.__getitem__,
        )
