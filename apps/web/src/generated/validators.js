// Generated from openapi.json by scripts/generate-validators.mjs. Do not edit.
"use strict";
export const AuthResult = validate11;
const schema12 = {"properties":{"storage_path":{"type":"string","title":"Storage Path","default":""},"items":{"items":{"$ref":"#/components/schemas/AuthAccount"},"type":"array","title":"Items"},"account_id":{"type":"string","title":"Account Id","default":""},"code":{"type":"string","title":"Code","default":""},"remaining":{"type":"integer","title":"Remaining","default":0},"message":{"type":"string","title":"Message","default":""}},"additionalProperties":false,"type":"object","title":"AuthResult"};
const schema13 = {"properties":{"account_id":{"type":"string","title":"Account Id"},"remark":{"type":"string","title":"Remark"},"issuer":{"type":"string","title":"Issuer"},"digits":{"type":"integer","title":"Digits"},"period":{"type":"integer","title":"Period"}},"additionalProperties":false,"type":"object","required":["account_id","remark","issuer","digits","period"],"title":"AuthAccount"};

function validate11(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
const _errs1 = errors;
for(const key0 in data){
if(!((((((key0 === "storage_path") || (key0 === "items")) || (key0 === "account_id")) || (key0 === "code")) || (key0 === "remaining")) || (key0 === "message"))){
validate11.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.storage_path !== undefined){
const _errs2 = errors;
if(typeof data.storage_path !== "string"){
validate11.errors = [{instancePath:instancePath+"/storage_path",schemaPath:"#/properties/storage_path/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.items !== undefined){
let data1 = data.items;
const _errs4 = errors;
if(errors === _errs4){
if(Array.isArray(data1)){
var valid1 = true;
const len0 = data1.length;
for(let i0=0; i0<len0; i0++){
let data2 = data1[i0];
const _errs6 = errors;
const _errs7 = errors;
if(errors === _errs7){
if(data2 && typeof data2 == "object" && !Array.isArray(data2)){
let missing0;
if((((((data2.account_id === undefined) && (missing0 = "account_id")) || ((data2.remark === undefined) && (missing0 = "remark"))) || ((data2.issuer === undefined) && (missing0 = "issuer"))) || ((data2.digits === undefined) && (missing0 = "digits"))) || ((data2.period === undefined) && (missing0 = "period"))){
validate11.errors = [{instancePath:instancePath+"/items/" + i0,schemaPath:"#/components/schemas/AuthAccount/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs9 = errors;
for(const key1 in data2){
if(!(((((key1 === "account_id") || (key1 === "remark")) || (key1 === "issuer")) || (key1 === "digits")) || (key1 === "period"))){
validate11.errors = [{instancePath:instancePath+"/items/" + i0,schemaPath:"#/components/schemas/AuthAccount/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs9 === errors){
if(data2.account_id !== undefined){
const _errs10 = errors;
if(typeof data2.account_id !== "string"){
validate11.errors = [{instancePath:instancePath+"/items/" + i0+"/account_id",schemaPath:"#/components/schemas/AuthAccount/properties/account_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid3 = _errs10 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data2.remark !== undefined){
const _errs12 = errors;
if(typeof data2.remark !== "string"){
validate11.errors = [{instancePath:instancePath+"/items/" + i0+"/remark",schemaPath:"#/components/schemas/AuthAccount/properties/remark/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid3 = _errs12 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data2.issuer !== undefined){
const _errs14 = errors;
if(typeof data2.issuer !== "string"){
validate11.errors = [{instancePath:instancePath+"/items/" + i0+"/issuer",schemaPath:"#/components/schemas/AuthAccount/properties/issuer/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid3 = _errs14 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data2.digits !== undefined){
let data6 = data2.digits;
const _errs16 = errors;
if(!((typeof data6 == "number") && (!(data6 % 1) && !isNaN(data6)))){
validate11.errors = [{instancePath:instancePath+"/items/" + i0+"/digits",schemaPath:"#/components/schemas/AuthAccount/properties/digits/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid3 = _errs16 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data2.period !== undefined){
let data7 = data2.period;
const _errs18 = errors;
if(!((typeof data7 == "number") && (!(data7 % 1) && !isNaN(data7)))){
validate11.errors = [{instancePath:instancePath+"/items/" + i0+"/period",schemaPath:"#/components/schemas/AuthAccount/properties/period/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid3 = _errs18 === errors;
}
else {
var valid3 = true;
}
}
}
}
}
}
}
}
else {
validate11.errors = [{instancePath:instancePath+"/items/" + i0,schemaPath:"#/components/schemas/AuthAccount/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid1 = _errs6 === errors;
if(!valid1){
break;
}
}
}
else {
validate11.errors = [{instancePath:instancePath+"/items",schemaPath:"#/properties/items/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.account_id !== undefined){
const _errs20 = errors;
if(typeof data.account_id !== "string"){
validate11.errors = [{instancePath:instancePath+"/account_id",schemaPath:"#/properties/account_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs20 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.code !== undefined){
const _errs22 = errors;
if(typeof data.code !== "string"){
validate11.errors = [{instancePath:instancePath+"/code",schemaPath:"#/properties/code/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs22 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.remaining !== undefined){
let data10 = data.remaining;
const _errs24 = errors;
if(!((typeof data10 == "number") && (!(data10 % 1) && !isNaN(data10)))){
validate11.errors = [{instancePath:instancePath+"/remaining",schemaPath:"#/properties/remaining/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs24 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.message !== undefined){
const _errs26 = errors;
if(typeof data.message !== "string"){
validate11.errors = [{instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs26 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
}
else {
validate11.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate11.errors = vErrors;
return errors === 0;
}

export const VaultResult = validate12;
const schema14 = {"properties":{"initialized":{"type":"boolean","title":"Initialized","default":true},"token":{"type":"string","title":"Token","default":""},"items":{"items":{"$ref":"#/components/schemas/Credential"},"type":"array","title":"Items"},"record_id":{"type":"string","title":"Record Id","default":""},"total":{"type":"integer","title":"Total","default":0},"next_offset":{"anyOf":[{"type":"integer"},{"type":"null"}],"title":"Next Offset"},"bundle":{"type":"string","title":"Bundle","default":""},"message":{"type":"string","title":"Message","default":""}},"additionalProperties":false,"type":"object","title":"VaultResult"};
const schema15 = {"properties":{"id":{"type":"string","title":"Id","default":""},"title":{"type":"string","maxLength":200,"minLength":1,"title":"Title"},"description":{"type":"string","maxLength":10000,"title":"Description","default":""},"kind":{"type":"string","enum":["text","file","image"],"title":"Kind","default":"text"},"content":{"type":"string","title":"Content","default":""},"filename":{"type":"string","maxLength":255,"title":"Filename","default":""},"created_at":{"anyOf":[{"type":"string","format":"date-time"},{"type":"null"}],"title":"Created At"},"updated_at":{"anyOf":[{"type":"string","format":"date-time"},{"type":"null"}],"title":"Updated At"},"expires_at":{"anyOf":[{"type":"string","format":"date-time"},{"type":"null"}],"title":"Expires At"},"expired":{"type":"boolean","title":"Expired","default":false}},"additionalProperties":false,"type":"object","required":["title"],"title":"Credential"};
const func2 = Object.prototype.hasOwnProperty;
const func3 = require("ajv/dist/runtime/ucs2length").default;

function validate12(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
const _errs1 = errors;
for(const key0 in data){
if(!((((((((key0 === "initialized") || (key0 === "token")) || (key0 === "items")) || (key0 === "record_id")) || (key0 === "total")) || (key0 === "next_offset")) || (key0 === "bundle")) || (key0 === "message"))){
validate12.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.initialized !== undefined){
const _errs2 = errors;
if(typeof data.initialized !== "boolean"){
validate12.errors = [{instancePath:instancePath+"/initialized",schemaPath:"#/properties/initialized/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.token !== undefined){
const _errs4 = errors;
if(typeof data.token !== "string"){
validate12.errors = [{instancePath:instancePath+"/token",schemaPath:"#/properties/token/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.items !== undefined){
let data2 = data.items;
const _errs6 = errors;
if(errors === _errs6){
if(Array.isArray(data2)){
var valid1 = true;
const len0 = data2.length;
for(let i0=0; i0<len0; i0++){
let data3 = data2[i0];
const _errs8 = errors;
const _errs9 = errors;
if(errors === _errs9){
if(data3 && typeof data3 == "object" && !Array.isArray(data3)){
let missing0;
if((data3.title === undefined) && (missing0 = "title")){
validate12.errors = [{instancePath:instancePath+"/items/" + i0,schemaPath:"#/components/schemas/Credential/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs11 = errors;
for(const key1 in data3){
if(!(func2.call(schema15.properties, key1))){
validate12.errors = [{instancePath:instancePath+"/items/" + i0,schemaPath:"#/components/schemas/Credential/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs11 === errors){
if(data3.id !== undefined){
const _errs12 = errors;
if(typeof data3.id !== "string"){
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/id",schemaPath:"#/components/schemas/Credential/properties/id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid3 = _errs12 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data3.title !== undefined){
let data5 = data3.title;
const _errs14 = errors;
if(errors === _errs14){
if(typeof data5 === "string"){
if(func3(data5) > 200){
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/title",schemaPath:"#/components/schemas/Credential/properties/title/maxLength",keyword:"maxLength",params:{limit: 200},message:"must NOT have more than 200 characters"}];
return false;
}
else {
if(func3(data5) < 1){
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/title",schemaPath:"#/components/schemas/Credential/properties/title/minLength",keyword:"minLength",params:{limit: 1},message:"must NOT have fewer than 1 characters"}];
return false;
}
}
}
else {
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/title",schemaPath:"#/components/schemas/Credential/properties/title/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid3 = _errs14 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data3.description !== undefined){
let data6 = data3.description;
const _errs16 = errors;
if(errors === _errs16){
if(typeof data6 === "string"){
if(func3(data6) > 10000){
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/description",schemaPath:"#/components/schemas/Credential/properties/description/maxLength",keyword:"maxLength",params:{limit: 10000},message:"must NOT have more than 10000 characters"}];
return false;
}
}
else {
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/description",schemaPath:"#/components/schemas/Credential/properties/description/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid3 = _errs16 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data3.kind !== undefined){
let data7 = data3.kind;
const _errs18 = errors;
if(typeof data7 !== "string"){
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/kind",schemaPath:"#/components/schemas/Credential/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!(((data7 === "text") || (data7 === "file")) || (data7 === "image"))){
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/kind",schemaPath:"#/components/schemas/Credential/properties/kind/enum",keyword:"enum",params:{allowedValues: schema15.properties.kind.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid3 = _errs18 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data3.content !== undefined){
const _errs20 = errors;
if(typeof data3.content !== "string"){
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/content",schemaPath:"#/components/schemas/Credential/properties/content/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid3 = _errs20 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data3.filename !== undefined){
let data9 = data3.filename;
const _errs22 = errors;
if(errors === _errs22){
if(typeof data9 === "string"){
if(func3(data9) > 255){
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/filename",schemaPath:"#/components/schemas/Credential/properties/filename/maxLength",keyword:"maxLength",params:{limit: 255},message:"must NOT have more than 255 characters"}];
return false;
}
}
else {
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/filename",schemaPath:"#/components/schemas/Credential/properties/filename/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid3 = _errs22 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data3.created_at !== undefined){
let data10 = data3.created_at;
const _errs24 = errors;
const _errs25 = errors;
let valid4 = false;
const _errs26 = errors;
if(errors === _errs26){
if(errors === _errs26){
if(!(typeof data10 === "string")){
const err0 = {instancePath:instancePath+"/items/" + i0+"/created_at",schemaPath:"#/components/schemas/Credential/properties/created_at/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
}
}
var _valid0 = _errs26 === errors;
valid4 = valid4 || _valid0;
if(!valid4){
const _errs28 = errors;
if(data10 !== null){
const err1 = {instancePath:instancePath+"/items/" + i0+"/created_at",schemaPath:"#/components/schemas/Credential/properties/created_at/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
var _valid0 = _errs28 === errors;
valid4 = valid4 || _valid0;
}
if(!valid4){
const err2 = {instancePath:instancePath+"/items/" + i0+"/created_at",schemaPath:"#/components/schemas/Credential/properties/created_at/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
validate12.errors = vErrors;
return false;
}
else {
errors = _errs25;
if(vErrors !== null){
if(_errs25){
vErrors.length = _errs25;
}
else {
vErrors = null;
}
}
}
var valid3 = _errs24 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data3.updated_at !== undefined){
let data11 = data3.updated_at;
const _errs30 = errors;
const _errs31 = errors;
let valid5 = false;
const _errs32 = errors;
if(errors === _errs32){
if(errors === _errs32){
if(!(typeof data11 === "string")){
const err3 = {instancePath:instancePath+"/items/" + i0+"/updated_at",schemaPath:"#/components/schemas/Credential/properties/updated_at/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
}
}
var _valid1 = _errs32 === errors;
valid5 = valid5 || _valid1;
if(!valid5){
const _errs34 = errors;
if(data11 !== null){
const err4 = {instancePath:instancePath+"/items/" + i0+"/updated_at",schemaPath:"#/components/schemas/Credential/properties/updated_at/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
var _valid1 = _errs34 === errors;
valid5 = valid5 || _valid1;
}
if(!valid5){
const err5 = {instancePath:instancePath+"/items/" + i0+"/updated_at",schemaPath:"#/components/schemas/Credential/properties/updated_at/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
validate12.errors = vErrors;
return false;
}
else {
errors = _errs31;
if(vErrors !== null){
if(_errs31){
vErrors.length = _errs31;
}
else {
vErrors = null;
}
}
}
var valid3 = _errs30 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data3.expires_at !== undefined){
let data12 = data3.expires_at;
const _errs36 = errors;
const _errs37 = errors;
let valid6 = false;
const _errs38 = errors;
if(errors === _errs38){
if(errors === _errs38){
if(!(typeof data12 === "string")){
const err6 = {instancePath:instancePath+"/items/" + i0+"/expires_at",schemaPath:"#/components/schemas/Credential/properties/expires_at/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
}
}
var _valid2 = _errs38 === errors;
valid6 = valid6 || _valid2;
if(!valid6){
const _errs40 = errors;
if(data12 !== null){
const err7 = {instancePath:instancePath+"/items/" + i0+"/expires_at",schemaPath:"#/components/schemas/Credential/properties/expires_at/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
var _valid2 = _errs40 === errors;
valid6 = valid6 || _valid2;
}
if(!valid6){
const err8 = {instancePath:instancePath+"/items/" + i0+"/expires_at",schemaPath:"#/components/schemas/Credential/properties/expires_at/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
validate12.errors = vErrors;
return false;
}
else {
errors = _errs37;
if(vErrors !== null){
if(_errs37){
vErrors.length = _errs37;
}
else {
vErrors = null;
}
}
}
var valid3 = _errs36 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data3.expired !== undefined){
const _errs42 = errors;
if(typeof data3.expired !== "boolean"){
validate12.errors = [{instancePath:instancePath+"/items/" + i0+"/expired",schemaPath:"#/components/schemas/Credential/properties/expired/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid3 = _errs42 === errors;
}
else {
var valid3 = true;
}
}
}
}
}
}
}
}
}
}
}
}
}
else {
validate12.errors = [{instancePath:instancePath+"/items/" + i0,schemaPath:"#/components/schemas/Credential/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid1 = _errs8 === errors;
if(!valid1){
break;
}
}
}
else {
validate12.errors = [{instancePath:instancePath+"/items",schemaPath:"#/properties/items/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.record_id !== undefined){
const _errs44 = errors;
if(typeof data.record_id !== "string"){
validate12.errors = [{instancePath:instancePath+"/record_id",schemaPath:"#/properties/record_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs44 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.total !== undefined){
let data15 = data.total;
const _errs46 = errors;
if(!((typeof data15 == "number") && (!(data15 % 1) && !isNaN(data15)))){
validate12.errors = [{instancePath:instancePath+"/total",schemaPath:"#/properties/total/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs46 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.next_offset !== undefined){
let data16 = data.next_offset;
const _errs48 = errors;
const _errs49 = errors;
let valid7 = false;
const _errs50 = errors;
if(!((typeof data16 == "number") && (!(data16 % 1) && !isNaN(data16)))){
const err9 = {instancePath:instancePath+"/next_offset",schemaPath:"#/properties/next_offset/anyOf/0/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
var _valid3 = _errs50 === errors;
valid7 = valid7 || _valid3;
if(!valid7){
const _errs52 = errors;
if(data16 !== null){
const err10 = {instancePath:instancePath+"/next_offset",schemaPath:"#/properties/next_offset/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
var _valid3 = _errs52 === errors;
valid7 = valid7 || _valid3;
}
if(!valid7){
const err11 = {instancePath:instancePath+"/next_offset",schemaPath:"#/properties/next_offset/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
validate12.errors = vErrors;
return false;
}
else {
errors = _errs49;
if(vErrors !== null){
if(_errs49){
vErrors.length = _errs49;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs48 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.bundle !== undefined){
const _errs54 = errors;
if(typeof data.bundle !== "string"){
validate12.errors = [{instancePath:instancePath+"/bundle",schemaPath:"#/properties/bundle/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs54 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.message !== undefined){
const _errs56 = errors;
if(typeof data.message !== "string"){
validate12.errors = [{instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs56 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
}
}
}
else {
validate12.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate12.errors = vErrors;
return errors === 0;
}

export const Catalog = validate13;
const schema16 = {"properties":{"items":{"items":{"$ref":"#/components/schemas/CatalogEntry"},"type":"array","title":"Items"},"total":{"type":"integer","title":"Total"},"next_cursor":{"anyOf":[{"type":"integer"},{"type":"null"}],"title":"Next Cursor"}},"additionalProperties":false,"type":"object","required":["items","total"],"title":"Catalog"};
const schema17 = {"properties":{"manifest":{"$ref":"#/components/schemas/Manifest"},"status":{"type":"string","enum":["available","disabled","unavailable","incompatible"],"title":"Status"},"reason":{"anyOf":[{"type":"string"},{"type":"null"}],"title":"Reason"},"available_operations":{"items":{"type":"string"},"type":"array","title":"Available Operations"}},"additionalProperties":false,"type":"object","required":["manifest","status","available_operations"],"title":"CatalogEntry"};
const schema18 = {"properties":{"manifest_version":{"type":"integer","const":1,"title":"Manifest Version"},"tool_id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","title":"Tool Id"},"version":{"type":"string","pattern":"^\\d+\\.\\d+\\.\\d+$","title":"Version"},"name":{"type":"string","title":"Name"},"description":{"type":"string","title":"Description"},"category":{"type":"string","title":"Category"},"tags":{"items":{"type":"string"},"type":"array","title":"Tags"},"execution_target":{"type":"string","const":"backend","title":"Execution Target"},"supported_modes":{"items":{"type":"string","enum":["source-web","docker-web","desktop"]},"type":"array","title":"Supported Modes"},"required_capabilities":{"items":{"type":"string"},"type":"array","title":"Required Capabilities"},"dependencies":{"items":{"$ref":"#/components/schemas/Dependency"},"type":"array","title":"Dependencies"},"operations":{"items":{"$ref":"#/components/schemas/Operation"},"type":"array","title":"Operations"},"ui":{"$ref":"#/components/schemas/ToolUI"},"docs":{"$ref":"#/components/schemas/ToolDocs"}},"additionalProperties":false,"type":"object","required":["manifest_version","tool_id","version","name","description","category","tags","execution_target","supported_modes","required_capabilities","dependencies","operations","ui","docs"],"title":"Manifest"};
const schema19 = {"properties":{"tool_id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","title":"Tool Id"},"version":{"type":"string","pattern":"^\\d+\\.\\d+\\.\\d+$","title":"Version"},"optional":{"type":"boolean","title":"Optional","default":false}},"additionalProperties":false,"type":"object","required":["tool_id","version"],"title":"Dependency"};
const schema20 = {"properties":{"operation_id":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$","title":"Operation Id"},"title":{"type":"string","title":"Title"},"description":{"type":"string","title":"Description"},"effects":{"type":"string","enum":["read-only","write","destructive","external"],"title":"Effects"},"ai_authorization":{"type":"string","const":"prompt","title":"Ai Authorization","default":"prompt"},"ai_callable":{"type":"boolean","const":true,"title":"Ai Callable"},"contract_version":{"type":"integer","const":1,"title":"Contract Version","default":1},"input_schema":{"type":"string","title":"Input Schema"},"output_schema":{"type":"string","title":"Output Schema"},"execution":{"type":"string","enum":["sync","job"],"title":"Execution","default":"sync"},"cancellable":{"type":"boolean","title":"Cancellable","default":false},"idempotent":{"type":"boolean","title":"Idempotent"},"timeout_seconds":{"type":"integer","maximum":30,"minimum":1,"title":"Timeout Seconds"},"max_input_bytes":{"anyOf":[{"type":"integer","minimum":1},{"type":"null"}],"title":"Max Input Bytes"}},"additionalProperties":false,"type":"object","required":["operation_id","title","description","effects","ai_callable","input_schema","output_schema","idempotent","timeout_seconds","max_input_bytes"],"title":"Operation"};
const schema21 = {"properties":{"route":{"type":"string","pattern":"^/tools/[a-z0-9-]+$","title":"Route"}},"additionalProperties":false,"type":"object","required":["route"],"title":"ToolUI"};
const schema22 = {"properties":{"overview":{"type":"string","title":"Overview"},"usage":{"type":"string","title":"Usage"}},"additionalProperties":false,"type":"object","required":["overview","usage"],"title":"ToolDocs"};
const pattern0 = new RegExp("^[a-z][a-z0-9]*(-[a-z0-9]+)*$", "u");
const pattern1 = new RegExp("^\\d+\\.\\d+\\.\\d+$", "u");
const pattern5 = new RegExp("^/tools/[a-z0-9-]+$", "u");

function validate15(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((((((((((((((data.manifest_version === undefined) && (missing0 = "manifest_version")) || ((data.tool_id === undefined) && (missing0 = "tool_id"))) || ((data.version === undefined) && (missing0 = "version"))) || ((data.name === undefined) && (missing0 = "name"))) || ((data.description === undefined) && (missing0 = "description"))) || ((data.category === undefined) && (missing0 = "category"))) || ((data.tags === undefined) && (missing0 = "tags"))) || ((data.execution_target === undefined) && (missing0 = "execution_target"))) || ((data.supported_modes === undefined) && (missing0 = "supported_modes"))) || ((data.required_capabilities === undefined) && (missing0 = "required_capabilities"))) || ((data.dependencies === undefined) && (missing0 = "dependencies"))) || ((data.operations === undefined) && (missing0 = "operations"))) || ((data.ui === undefined) && (missing0 = "ui"))) || ((data.docs === undefined) && (missing0 = "docs"))){
validate15.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(func2.call(schema18.properties, key0))){
validate15.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.manifest_version !== undefined){
let data0 = data.manifest_version;
const _errs2 = errors;
if(!((typeof data0 == "number") && (!(data0 % 1) && !isNaN(data0)))){
validate15.errors = [{instancePath:instancePath+"/manifest_version",schemaPath:"#/properties/manifest_version/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
if(1 !== data0){
validate15.errors = [{instancePath:instancePath+"/manifest_version",schemaPath:"#/properties/manifest_version/const",keyword:"const",params:{allowedValue: 1},message:"must be equal to constant"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.tool_id !== undefined){
let data1 = data.tool_id;
const _errs4 = errors;
if(errors === _errs4){
if(typeof data1 === "string"){
if(!pattern0.test(data1)){
validate15.errors = [{instancePath:instancePath+"/tool_id",schemaPath:"#/properties/tool_id/pattern",keyword:"pattern",params:{pattern: "^[a-z][a-z0-9]*(-[a-z0-9]+)*$"},message:"must match pattern \""+"^[a-z][a-z0-9]*(-[a-z0-9]+)*$"+"\""}];
return false;
}
}
else {
validate15.errors = [{instancePath:instancePath+"/tool_id",schemaPath:"#/properties/tool_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.version !== undefined){
let data2 = data.version;
const _errs6 = errors;
if(errors === _errs6){
if(typeof data2 === "string"){
if(!pattern1.test(data2)){
validate15.errors = [{instancePath:instancePath+"/version",schemaPath:"#/properties/version/pattern",keyword:"pattern",params:{pattern: "^\\d+\\.\\d+\\.\\d+$"},message:"must match pattern \""+"^\\d+\\.\\d+\\.\\d+$"+"\""}];
return false;
}
}
else {
validate15.errors = [{instancePath:instancePath+"/version",schemaPath:"#/properties/version/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.name !== undefined){
const _errs8 = errors;
if(typeof data.name !== "string"){
validate15.errors = [{instancePath:instancePath+"/name",schemaPath:"#/properties/name/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.description !== undefined){
const _errs10 = errors;
if(typeof data.description !== "string"){
validate15.errors = [{instancePath:instancePath+"/description",schemaPath:"#/properties/description/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs10 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.category !== undefined){
const _errs12 = errors;
if(typeof data.category !== "string"){
validate15.errors = [{instancePath:instancePath+"/category",schemaPath:"#/properties/category/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs12 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.tags !== undefined){
let data6 = data.tags;
const _errs14 = errors;
if(errors === _errs14){
if(Array.isArray(data6)){
var valid1 = true;
const len0 = data6.length;
for(let i0=0; i0<len0; i0++){
const _errs16 = errors;
if(typeof data6[i0] !== "string"){
validate15.errors = [{instancePath:instancePath+"/tags/" + i0,schemaPath:"#/properties/tags/items/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid1 = _errs16 === errors;
if(!valid1){
break;
}
}
}
else {
validate15.errors = [{instancePath:instancePath+"/tags",schemaPath:"#/properties/tags/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs14 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.execution_target !== undefined){
let data8 = data.execution_target;
const _errs18 = errors;
if(typeof data8 !== "string"){
validate15.errors = [{instancePath:instancePath+"/execution_target",schemaPath:"#/properties/execution_target/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if("backend" !== data8){
validate15.errors = [{instancePath:instancePath+"/execution_target",schemaPath:"#/properties/execution_target/const",keyword:"const",params:{allowedValue: "backend"},message:"must be equal to constant"}];
return false;
}
var valid0 = _errs18 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.supported_modes !== undefined){
let data9 = data.supported_modes;
const _errs20 = errors;
if(errors === _errs20){
if(Array.isArray(data9)){
var valid2 = true;
const len1 = data9.length;
for(let i1=0; i1<len1; i1++){
let data10 = data9[i1];
const _errs22 = errors;
if(typeof data10 !== "string"){
validate15.errors = [{instancePath:instancePath+"/supported_modes/" + i1,schemaPath:"#/properties/supported_modes/items/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!(((data10 === "source-web") || (data10 === "docker-web")) || (data10 === "desktop"))){
validate15.errors = [{instancePath:instancePath+"/supported_modes/" + i1,schemaPath:"#/properties/supported_modes/items/enum",keyword:"enum",params:{allowedValues: schema18.properties.supported_modes.items.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid2 = _errs22 === errors;
if(!valid2){
break;
}
}
}
else {
validate15.errors = [{instancePath:instancePath+"/supported_modes",schemaPath:"#/properties/supported_modes/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs20 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.required_capabilities !== undefined){
let data11 = data.required_capabilities;
const _errs24 = errors;
if(errors === _errs24){
if(Array.isArray(data11)){
var valid3 = true;
const len2 = data11.length;
for(let i2=0; i2<len2; i2++){
const _errs26 = errors;
if(typeof data11[i2] !== "string"){
validate15.errors = [{instancePath:instancePath+"/required_capabilities/" + i2,schemaPath:"#/properties/required_capabilities/items/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid3 = _errs26 === errors;
if(!valid3){
break;
}
}
}
else {
validate15.errors = [{instancePath:instancePath+"/required_capabilities",schemaPath:"#/properties/required_capabilities/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs24 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.dependencies !== undefined){
let data13 = data.dependencies;
const _errs28 = errors;
if(errors === _errs28){
if(Array.isArray(data13)){
var valid4 = true;
const len3 = data13.length;
for(let i3=0; i3<len3; i3++){
let data14 = data13[i3];
const _errs30 = errors;
const _errs31 = errors;
if(errors === _errs31){
if(data14 && typeof data14 == "object" && !Array.isArray(data14)){
let missing1;
if(((data14.tool_id === undefined) && (missing1 = "tool_id")) || ((data14.version === undefined) && (missing1 = "version"))){
validate15.errors = [{instancePath:instancePath+"/dependencies/" + i3,schemaPath:"#/components/schemas/Dependency/required",keyword:"required",params:{missingProperty: missing1},message:"must have required property '"+missing1+"'"}];
return false;
}
else {
const _errs33 = errors;
for(const key1 in data14){
if(!(((key1 === "tool_id") || (key1 === "version")) || (key1 === "optional"))){
validate15.errors = [{instancePath:instancePath+"/dependencies/" + i3,schemaPath:"#/components/schemas/Dependency/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs33 === errors){
if(data14.tool_id !== undefined){
let data15 = data14.tool_id;
const _errs34 = errors;
if(errors === _errs34){
if(typeof data15 === "string"){
if(!pattern0.test(data15)){
validate15.errors = [{instancePath:instancePath+"/dependencies/" + i3+"/tool_id",schemaPath:"#/components/schemas/Dependency/properties/tool_id/pattern",keyword:"pattern",params:{pattern: "^[a-z][a-z0-9]*(-[a-z0-9]+)*$"},message:"must match pattern \""+"^[a-z][a-z0-9]*(-[a-z0-9]+)*$"+"\""}];
return false;
}
}
else {
validate15.errors = [{instancePath:instancePath+"/dependencies/" + i3+"/tool_id",schemaPath:"#/components/schemas/Dependency/properties/tool_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid6 = _errs34 === errors;
}
else {
var valid6 = true;
}
if(valid6){
if(data14.version !== undefined){
let data16 = data14.version;
const _errs36 = errors;
if(errors === _errs36){
if(typeof data16 === "string"){
if(!pattern1.test(data16)){
validate15.errors = [{instancePath:instancePath+"/dependencies/" + i3+"/version",schemaPath:"#/components/schemas/Dependency/properties/version/pattern",keyword:"pattern",params:{pattern: "^\\d+\\.\\d+\\.\\d+$"},message:"must match pattern \""+"^\\d+\\.\\d+\\.\\d+$"+"\""}];
return false;
}
}
else {
validate15.errors = [{instancePath:instancePath+"/dependencies/" + i3+"/version",schemaPath:"#/components/schemas/Dependency/properties/version/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid6 = _errs36 === errors;
}
else {
var valid6 = true;
}
if(valid6){
if(data14.optional !== undefined){
const _errs38 = errors;
if(typeof data14.optional !== "boolean"){
validate15.errors = [{instancePath:instancePath+"/dependencies/" + i3+"/optional",schemaPath:"#/components/schemas/Dependency/properties/optional/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid6 = _errs38 === errors;
}
else {
var valid6 = true;
}
}
}
}
}
}
else {
validate15.errors = [{instancePath:instancePath+"/dependencies/" + i3,schemaPath:"#/components/schemas/Dependency/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid4 = _errs30 === errors;
if(!valid4){
break;
}
}
}
else {
validate15.errors = [{instancePath:instancePath+"/dependencies",schemaPath:"#/properties/dependencies/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs28 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.operations !== undefined){
let data18 = data.operations;
const _errs40 = errors;
if(errors === _errs40){
if(Array.isArray(data18)){
var valid7 = true;
const len4 = data18.length;
for(let i4=0; i4<len4; i4++){
let data19 = data18[i4];
const _errs42 = errors;
const _errs43 = errors;
if(errors === _errs43){
if(data19 && typeof data19 == "object" && !Array.isArray(data19)){
let missing2;
if(((((((((((data19.operation_id === undefined) && (missing2 = "operation_id")) || ((data19.title === undefined) && (missing2 = "title"))) || ((data19.description === undefined) && (missing2 = "description"))) || ((data19.effects === undefined) && (missing2 = "effects"))) || ((data19.ai_callable === undefined) && (missing2 = "ai_callable"))) || ((data19.input_schema === undefined) && (missing2 = "input_schema"))) || ((data19.output_schema === undefined) && (missing2 = "output_schema"))) || ((data19.idempotent === undefined) && (missing2 = "idempotent"))) || ((data19.timeout_seconds === undefined) && (missing2 = "timeout_seconds"))) || ((data19.max_input_bytes === undefined) && (missing2 = "max_input_bytes"))){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4,schemaPath:"#/components/schemas/Operation/required",keyword:"required",params:{missingProperty: missing2},message:"must have required property '"+missing2+"'"}];
return false;
}
else {
const _errs45 = errors;
for(const key2 in data19){
if(!(func2.call(schema20.properties, key2))){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4,schemaPath:"#/components/schemas/Operation/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key2},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs45 === errors){
if(data19.operation_id !== undefined){
let data20 = data19.operation_id;
const _errs46 = errors;
if(errors === _errs46){
if(typeof data20 === "string"){
if(!pattern0.test(data20)){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/operation_id",schemaPath:"#/components/schemas/Operation/properties/operation_id/pattern",keyword:"pattern",params:{pattern: "^[a-z][a-z0-9]*(-[a-z0-9]+)*$"},message:"must match pattern \""+"^[a-z][a-z0-9]*(-[a-z0-9]+)*$"+"\""}];
return false;
}
}
else {
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/operation_id",schemaPath:"#/components/schemas/Operation/properties/operation_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid9 = _errs46 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.title !== undefined){
const _errs48 = errors;
if(typeof data19.title !== "string"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/title",schemaPath:"#/components/schemas/Operation/properties/title/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid9 = _errs48 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.description !== undefined){
const _errs50 = errors;
if(typeof data19.description !== "string"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/description",schemaPath:"#/components/schemas/Operation/properties/description/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid9 = _errs50 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.effects !== undefined){
let data23 = data19.effects;
const _errs52 = errors;
if(typeof data23 !== "string"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/effects",schemaPath:"#/components/schemas/Operation/properties/effects/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!((((data23 === "read-only") || (data23 === "write")) || (data23 === "destructive")) || (data23 === "external"))){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/effects",schemaPath:"#/components/schemas/Operation/properties/effects/enum",keyword:"enum",params:{allowedValues: schema20.properties.effects.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid9 = _errs52 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.ai_authorization !== undefined){
let data24 = data19.ai_authorization;
const _errs54 = errors;
if(typeof data24 !== "string"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/ai_authorization",schemaPath:"#/components/schemas/Operation/properties/ai_authorization/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if("prompt" !== data24){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/ai_authorization",schemaPath:"#/components/schemas/Operation/properties/ai_authorization/const",keyword:"const",params:{allowedValue: "prompt"},message:"must be equal to constant"}];
return false;
}
var valid9 = _errs54 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.ai_callable !== undefined){
let data25 = data19.ai_callable;
const _errs56 = errors;
if(typeof data25 !== "boolean"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/ai_callable",schemaPath:"#/components/schemas/Operation/properties/ai_callable/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
if(true !== data25){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/ai_callable",schemaPath:"#/components/schemas/Operation/properties/ai_callable/const",keyword:"const",params:{allowedValue: true},message:"must be equal to constant"}];
return false;
}
var valid9 = _errs56 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.contract_version !== undefined){
let data26 = data19.contract_version;
const _errs58 = errors;
if(!((typeof data26 == "number") && (!(data26 % 1) && !isNaN(data26)))){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/contract_version",schemaPath:"#/components/schemas/Operation/properties/contract_version/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
if(1 !== data26){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/contract_version",schemaPath:"#/components/schemas/Operation/properties/contract_version/const",keyword:"const",params:{allowedValue: 1},message:"must be equal to constant"}];
return false;
}
var valid9 = _errs58 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.input_schema !== undefined){
const _errs60 = errors;
if(typeof data19.input_schema !== "string"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/input_schema",schemaPath:"#/components/schemas/Operation/properties/input_schema/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid9 = _errs60 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.output_schema !== undefined){
const _errs62 = errors;
if(typeof data19.output_schema !== "string"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/output_schema",schemaPath:"#/components/schemas/Operation/properties/output_schema/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid9 = _errs62 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.execution !== undefined){
let data29 = data19.execution;
const _errs64 = errors;
if(typeof data29 !== "string"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/execution",schemaPath:"#/components/schemas/Operation/properties/execution/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!((data29 === "sync") || (data29 === "job"))){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/execution",schemaPath:"#/components/schemas/Operation/properties/execution/enum",keyword:"enum",params:{allowedValues: schema20.properties.execution.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid9 = _errs64 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.cancellable !== undefined){
const _errs66 = errors;
if(typeof data19.cancellable !== "boolean"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/cancellable",schemaPath:"#/components/schemas/Operation/properties/cancellable/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid9 = _errs66 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.idempotent !== undefined){
const _errs68 = errors;
if(typeof data19.idempotent !== "boolean"){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/idempotent",schemaPath:"#/components/schemas/Operation/properties/idempotent/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid9 = _errs68 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.timeout_seconds !== undefined){
let data32 = data19.timeout_seconds;
const _errs70 = errors;
if(!((typeof data32 == "number") && (!(data32 % 1) && !isNaN(data32)))){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/timeout_seconds",schemaPath:"#/components/schemas/Operation/properties/timeout_seconds/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
if(errors === _errs70){
if(typeof data32 == "number"){
if(data32 > 30 || isNaN(data32)){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/timeout_seconds",schemaPath:"#/components/schemas/Operation/properties/timeout_seconds/maximum",keyword:"maximum",params:{comparison: "<=", limit: 30},message:"must be <= 30"}];
return false;
}
else {
if(data32 < 1 || isNaN(data32)){
validate15.errors = [{instancePath:instancePath+"/operations/" + i4+"/timeout_seconds",schemaPath:"#/components/schemas/Operation/properties/timeout_seconds/minimum",keyword:"minimum",params:{comparison: ">=", limit: 1},message:"must be >= 1"}];
return false;
}
}
}
}
var valid9 = _errs70 === errors;
}
else {
var valid9 = true;
}
if(valid9){
if(data19.max_input_bytes !== undefined){
let data33 = data19.max_input_bytes;
const _errs72 = errors;
const _errs73 = errors;
let valid10 = false;
const _errs74 = errors;
if(!((typeof data33 == "number") && (!(data33 % 1) && !isNaN(data33)))){
const err0 = {instancePath:instancePath+"/operations/" + i4+"/max_input_bytes",schemaPath:"#/components/schemas/Operation/properties/max_input_bytes/anyOf/0/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if(errors === _errs74){
if(typeof data33 == "number"){
if(data33 < 1 || isNaN(data33)){
const err1 = {instancePath:instancePath+"/operations/" + i4+"/max_input_bytes",schemaPath:"#/components/schemas/Operation/properties/max_input_bytes/anyOf/0/minimum",keyword:"minimum",params:{comparison: ">=", limit: 1},message:"must be >= 1"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
}
}
var _valid0 = _errs74 === errors;
valid10 = valid10 || _valid0;
if(!valid10){
const _errs76 = errors;
if(data33 !== null){
const err2 = {instancePath:instancePath+"/operations/" + i4+"/max_input_bytes",schemaPath:"#/components/schemas/Operation/properties/max_input_bytes/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
var _valid0 = _errs76 === errors;
valid10 = valid10 || _valid0;
}
if(!valid10){
const err3 = {instancePath:instancePath+"/operations/" + i4+"/max_input_bytes",schemaPath:"#/components/schemas/Operation/properties/max_input_bytes/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
validate15.errors = vErrors;
return false;
}
else {
errors = _errs73;
if(vErrors !== null){
if(_errs73){
vErrors.length = _errs73;
}
else {
vErrors = null;
}
}
}
var valid9 = _errs72 === errors;
}
else {
var valid9 = true;
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
else {
validate15.errors = [{instancePath:instancePath+"/operations/" + i4,schemaPath:"#/components/schemas/Operation/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid7 = _errs42 === errors;
if(!valid7){
break;
}
}
}
else {
validate15.errors = [{instancePath:instancePath+"/operations",schemaPath:"#/properties/operations/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs40 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.ui !== undefined){
let data34 = data.ui;
const _errs78 = errors;
const _errs79 = errors;
if(errors === _errs79){
if(data34 && typeof data34 == "object" && !Array.isArray(data34)){
let missing3;
if((data34.route === undefined) && (missing3 = "route")){
validate15.errors = [{instancePath:instancePath+"/ui",schemaPath:"#/components/schemas/ToolUI/required",keyword:"required",params:{missingProperty: missing3},message:"must have required property '"+missing3+"'"}];
return false;
}
else {
const _errs81 = errors;
for(const key3 in data34){
if(!(key3 === "route")){
validate15.errors = [{instancePath:instancePath+"/ui",schemaPath:"#/components/schemas/ToolUI/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key3},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs81 === errors){
if(data34.route !== undefined){
let data35 = data34.route;
const _errs82 = errors;
if(errors === _errs82){
if(typeof data35 === "string"){
if(!pattern5.test(data35)){
validate15.errors = [{instancePath:instancePath+"/ui/route",schemaPath:"#/components/schemas/ToolUI/properties/route/pattern",keyword:"pattern",params:{pattern: "^/tools/[a-z0-9-]+$"},message:"must match pattern \""+"^/tools/[a-z0-9-]+$"+"\""}];
return false;
}
}
else {
validate15.errors = [{instancePath:instancePath+"/ui/route",schemaPath:"#/components/schemas/ToolUI/properties/route/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
}
}
}
}
else {
validate15.errors = [{instancePath:instancePath+"/ui",schemaPath:"#/components/schemas/ToolUI/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid0 = _errs78 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.docs !== undefined){
let data36 = data.docs;
const _errs84 = errors;
const _errs85 = errors;
if(errors === _errs85){
if(data36 && typeof data36 == "object" && !Array.isArray(data36)){
let missing4;
if(((data36.overview === undefined) && (missing4 = "overview")) || ((data36.usage === undefined) && (missing4 = "usage"))){
validate15.errors = [{instancePath:instancePath+"/docs",schemaPath:"#/components/schemas/ToolDocs/required",keyword:"required",params:{missingProperty: missing4},message:"must have required property '"+missing4+"'"}];
return false;
}
else {
const _errs87 = errors;
for(const key4 in data36){
if(!((key4 === "overview") || (key4 === "usage"))){
validate15.errors = [{instancePath:instancePath+"/docs",schemaPath:"#/components/schemas/ToolDocs/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key4},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs87 === errors){
if(data36.overview !== undefined){
const _errs88 = errors;
if(typeof data36.overview !== "string"){
validate15.errors = [{instancePath:instancePath+"/docs/overview",schemaPath:"#/components/schemas/ToolDocs/properties/overview/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid14 = _errs88 === errors;
}
else {
var valid14 = true;
}
if(valid14){
if(data36.usage !== undefined){
const _errs90 = errors;
if(typeof data36.usage !== "string"){
validate15.errors = [{instancePath:instancePath+"/docs/usage",schemaPath:"#/components/schemas/ToolDocs/properties/usage/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid14 = _errs90 === errors;
}
else {
var valid14 = true;
}
}
}
}
}
else {
validate15.errors = [{instancePath:instancePath+"/docs",schemaPath:"#/components/schemas/ToolDocs/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid0 = _errs84 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
else {
validate15.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate15.errors = vErrors;
return errors === 0;
}


function validate14(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((data.manifest === undefined) && (missing0 = "manifest")) || ((data.status === undefined) && (missing0 = "status"))) || ((data.available_operations === undefined) && (missing0 = "available_operations"))){
validate14.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((((key0 === "manifest") || (key0 === "status")) || (key0 === "reason")) || (key0 === "available_operations"))){
validate14.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.manifest !== undefined){
const _errs2 = errors;
if(!(validate15(data.manifest, {instancePath:instancePath+"/manifest",parentData:data,parentDataProperty:"manifest",rootData}))){
vErrors = vErrors === null ? validate15.errors : vErrors.concat(validate15.errors);
errors = vErrors.length;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.status !== undefined){
let data1 = data.status;
const _errs3 = errors;
if(typeof data1 !== "string"){
validate14.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!((((data1 === "available") || (data1 === "disabled")) || (data1 === "unavailable")) || (data1 === "incompatible"))){
validate14.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/enum",keyword:"enum",params:{allowedValues: schema17.properties.status.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid0 = _errs3 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.reason !== undefined){
let data2 = data.reason;
const _errs5 = errors;
const _errs6 = errors;
let valid1 = false;
const _errs7 = errors;
if(typeof data2 !== "string"){
const err0 = {instancePath:instancePath+"/reason",schemaPath:"#/properties/reason/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
var _valid0 = _errs7 === errors;
valid1 = valid1 || _valid0;
if(!valid1){
const _errs9 = errors;
if(data2 !== null){
const err1 = {instancePath:instancePath+"/reason",schemaPath:"#/properties/reason/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
var _valid0 = _errs9 === errors;
valid1 = valid1 || _valid0;
}
if(!valid1){
const err2 = {instancePath:instancePath+"/reason",schemaPath:"#/properties/reason/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
validate14.errors = vErrors;
return false;
}
else {
errors = _errs6;
if(vErrors !== null){
if(_errs6){
vErrors.length = _errs6;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs5 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.available_operations !== undefined){
let data3 = data.available_operations;
const _errs11 = errors;
if(errors === _errs11){
if(Array.isArray(data3)){
var valid2 = true;
const len0 = data3.length;
for(let i0=0; i0<len0; i0++){
const _errs13 = errors;
if(typeof data3[i0] !== "string"){
validate14.errors = [{instancePath:instancePath+"/available_operations/" + i0,schemaPath:"#/properties/available_operations/items/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid2 = _errs13 === errors;
if(!valid2){
break;
}
}
}
else {
validate14.errors = [{instancePath:instancePath+"/available_operations",schemaPath:"#/properties/available_operations/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs11 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
else {
validate14.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate14.errors = vErrors;
return errors === 0;
}


function validate13(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((data.items === undefined) && (missing0 = "items")) || ((data.total === undefined) && (missing0 = "total"))){
validate13.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(((key0 === "items") || (key0 === "total")) || (key0 === "next_cursor"))){
validate13.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.items !== undefined){
let data0 = data.items;
const _errs2 = errors;
if(errors === _errs2){
if(Array.isArray(data0)){
var valid1 = true;
const len0 = data0.length;
for(let i0=0; i0<len0; i0++){
const _errs4 = errors;
if(!(validate14(data0[i0], {instancePath:instancePath+"/items/" + i0,parentData:data0,parentDataProperty:i0,rootData}))){
vErrors = vErrors === null ? validate14.errors : vErrors.concat(validate14.errors);
errors = vErrors.length;
}
var valid1 = _errs4 === errors;
if(!valid1){
break;
}
}
}
else {
validate13.errors = [{instancePath:instancePath+"/items",schemaPath:"#/properties/items/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.total !== undefined){
let data2 = data.total;
const _errs5 = errors;
if(!((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2)))){
validate13.errors = [{instancePath:instancePath+"/total",schemaPath:"#/properties/total/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs5 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.next_cursor !== undefined){
let data3 = data.next_cursor;
const _errs7 = errors;
const _errs8 = errors;
let valid2 = false;
const _errs9 = errors;
if(!((typeof data3 == "number") && (!(data3 % 1) && !isNaN(data3)))){
const err0 = {instancePath:instancePath+"/next_cursor",schemaPath:"#/properties/next_cursor/anyOf/0/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
var _valid0 = _errs9 === errors;
valid2 = valid2 || _valid0;
if(!valid2){
const _errs11 = errors;
if(data3 !== null){
const err1 = {instancePath:instancePath+"/next_cursor",schemaPath:"#/properties/next_cursor/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
var _valid0 = _errs11 === errors;
valid2 = valid2 || _valid0;
}
if(!valid2){
const err2 = {instancePath:instancePath+"/next_cursor",schemaPath:"#/properties/next_cursor/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
validate13.errors = vErrors;
return false;
}
else {
errors = _errs8;
if(vErrors !== null){
if(_errs8){
vErrors.length = _errs8;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs7 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
else {
validate13.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate13.errors = vErrors;
return errors === 0;
}

export const CatalogEntry = validate18;

function validate18(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((data.manifest === undefined) && (missing0 = "manifest")) || ((data.status === undefined) && (missing0 = "status"))) || ((data.available_operations === undefined) && (missing0 = "available_operations"))){
validate18.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((((key0 === "manifest") || (key0 === "status")) || (key0 === "reason")) || (key0 === "available_operations"))){
validate18.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.manifest !== undefined){
const _errs2 = errors;
if(!(validate15(data.manifest, {instancePath:instancePath+"/manifest",parentData:data,parentDataProperty:"manifest",rootData}))){
vErrors = vErrors === null ? validate15.errors : vErrors.concat(validate15.errors);
errors = vErrors.length;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.status !== undefined){
let data1 = data.status;
const _errs3 = errors;
if(typeof data1 !== "string"){
validate18.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!((((data1 === "available") || (data1 === "disabled")) || (data1 === "unavailable")) || (data1 === "incompatible"))){
validate18.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/enum",keyword:"enum",params:{allowedValues: schema17.properties.status.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid0 = _errs3 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.reason !== undefined){
let data2 = data.reason;
const _errs5 = errors;
const _errs6 = errors;
let valid1 = false;
const _errs7 = errors;
if(typeof data2 !== "string"){
const err0 = {instancePath:instancePath+"/reason",schemaPath:"#/properties/reason/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
var _valid0 = _errs7 === errors;
valid1 = valid1 || _valid0;
if(!valid1){
const _errs9 = errors;
if(data2 !== null){
const err1 = {instancePath:instancePath+"/reason",schemaPath:"#/properties/reason/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
var _valid0 = _errs9 === errors;
valid1 = valid1 || _valid0;
}
if(!valid1){
const err2 = {instancePath:instancePath+"/reason",schemaPath:"#/properties/reason/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
validate18.errors = vErrors;
return false;
}
else {
errors = _errs6;
if(vErrors !== null){
if(_errs6){
vErrors.length = _errs6;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs5 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.available_operations !== undefined){
let data3 = data.available_operations;
const _errs11 = errors;
if(errors === _errs11){
if(Array.isArray(data3)){
var valid2 = true;
const len0 = data3.length;
for(let i0=0; i0<len0; i0++){
const _errs13 = errors;
if(typeof data3[i0] !== "string"){
validate18.errors = [{instancePath:instancePath+"/available_operations/" + i0,schemaPath:"#/properties/available_operations/items/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid2 = _errs13 === errors;
if(!valid2){
break;
}
}
}
else {
validate18.errors = [{instancePath:instancePath+"/available_operations",schemaPath:"#/properties/available_operations/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs11 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
else {
validate18.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate18.errors = vErrors;
return errors === 0;
}

export const Capabilities = validate20;
const schema24 = {"properties":{"mode":{"type":"string","enum":["source-web","docker-web","desktop"],"title":"Mode"},"capabilities":{"additionalProperties":{"type":"boolean"},"type":"object","title":"Capabilities"},"jobs_supported":{"type":"boolean","title":"Jobs Supported","default":true},"artifacts_supported":{"type":"boolean","title":"Artifacts Supported","default":true},"artifact_retention_hours":{"type":"integer","maximum":168,"minimum":1,"title":"Artifact Retention Hours","default":24}},"additionalProperties":false,"type":"object","required":["mode","capabilities"],"title":"Capabilities"};

function validate20(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((data.mode === undefined) && (missing0 = "mode")) || ((data.capabilities === undefined) && (missing0 = "capabilities"))){
validate20.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(((((key0 === "mode") || (key0 === "capabilities")) || (key0 === "jobs_supported")) || (key0 === "artifacts_supported")) || (key0 === "artifact_retention_hours"))){
validate20.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.mode !== undefined){
let data0 = data.mode;
const _errs2 = errors;
if(typeof data0 !== "string"){
validate20.errors = [{instancePath:instancePath+"/mode",schemaPath:"#/properties/mode/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!(((data0 === "source-web") || (data0 === "docker-web")) || (data0 === "desktop"))){
validate20.errors = [{instancePath:instancePath+"/mode",schemaPath:"#/properties/mode/enum",keyword:"enum",params:{allowedValues: schema24.properties.mode.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.capabilities !== undefined){
let data1 = data.capabilities;
const _errs4 = errors;
if(errors === _errs4){
if(data1 && typeof data1 == "object" && !Array.isArray(data1)){
for(const key1 in data1){
const _errs7 = errors;
if(typeof data1[key1] !== "boolean"){
validate20.errors = [{instancePath:instancePath+"/capabilities/" + key1.replace(/~/g, "~0").replace(/\//g, "~1"),schemaPath:"#/properties/capabilities/additionalProperties/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid1 = _errs7 === errors;
if(!valid1){
break;
}
}
}
else {
validate20.errors = [{instancePath:instancePath+"/capabilities",schemaPath:"#/properties/capabilities/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.jobs_supported !== undefined){
const _errs9 = errors;
if(typeof data.jobs_supported !== "boolean"){
validate20.errors = [{instancePath:instancePath+"/jobs_supported",schemaPath:"#/properties/jobs_supported/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs9 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.artifacts_supported !== undefined){
const _errs11 = errors;
if(typeof data.artifacts_supported !== "boolean"){
validate20.errors = [{instancePath:instancePath+"/artifacts_supported",schemaPath:"#/properties/artifacts_supported/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs11 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.artifact_retention_hours !== undefined){
let data5 = data.artifact_retention_hours;
const _errs13 = errors;
if(!((typeof data5 == "number") && (!(data5 % 1) && !isNaN(data5)))){
validate20.errors = [{instancePath:instancePath+"/artifact_retention_hours",schemaPath:"#/properties/artifact_retention_hours/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
if(errors === _errs13){
if(typeof data5 == "number"){
if(data5 > 168 || isNaN(data5)){
validate20.errors = [{instancePath:instancePath+"/artifact_retention_hours",schemaPath:"#/properties/artifact_retention_hours/maximum",keyword:"maximum",params:{comparison: "<=", limit: 168},message:"must be <= 168"}];
return false;
}
else {
if(data5 < 1 || isNaN(data5)){
validate20.errors = [{instancePath:instancePath+"/artifact_retention_hours",schemaPath:"#/properties/artifact_retention_hours/minimum",keyword:"minimum",params:{comparison: ">=", limit: 1},message:"must be >= 1"}];
return false;
}
}
}
}
var valid0 = _errs13 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
}
else {
validate20.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate20.errors = vErrors;
return errors === 0;
}

export const ErrorResponse = validate21;
const schema25 = {"properties":{"error":{"$ref":"#/components/schemas/ErrorInfo"},"request_id":{"type":"string","title":"Request Id"}},"additionalProperties":false,"type":"object","required":["error","request_id"],"title":"ErrorResponse"};
const schema26 = {"properties":{"code":{"type":"string","title":"Code"},"message":{"type":"string","title":"Message"},"details":{"items":{"additionalProperties":{"anyOf":[{"type":"string"},{"type":"integer"}]},"type":"object"},"type":"array","title":"Details"}},"additionalProperties":false,"type":"object","required":["code","message"],"title":"ErrorInfo"};

function validate21(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((data.error === undefined) && (missing0 = "error")) || ((data.request_id === undefined) && (missing0 = "request_id"))){
validate21.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((key0 === "error") || (key0 === "request_id"))){
validate21.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.error !== undefined){
let data0 = data.error;
const _errs2 = errors;
const _errs3 = errors;
if(errors === _errs3){
if(data0 && typeof data0 == "object" && !Array.isArray(data0)){
let missing1;
if(((data0.code === undefined) && (missing1 = "code")) || ((data0.message === undefined) && (missing1 = "message"))){
validate21.errors = [{instancePath:instancePath+"/error",schemaPath:"#/components/schemas/ErrorInfo/required",keyword:"required",params:{missingProperty: missing1},message:"must have required property '"+missing1+"'"}];
return false;
}
else {
const _errs5 = errors;
for(const key1 in data0){
if(!(((key1 === "code") || (key1 === "message")) || (key1 === "details"))){
validate21.errors = [{instancePath:instancePath+"/error",schemaPath:"#/components/schemas/ErrorInfo/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs5 === errors){
if(data0.code !== undefined){
const _errs6 = errors;
if(typeof data0.code !== "string"){
validate21.errors = [{instancePath:instancePath+"/error/code",schemaPath:"#/components/schemas/ErrorInfo/properties/code/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid2 = _errs6 === errors;
}
else {
var valid2 = true;
}
if(valid2){
if(data0.message !== undefined){
const _errs8 = errors;
if(typeof data0.message !== "string"){
validate21.errors = [{instancePath:instancePath+"/error/message",schemaPath:"#/components/schemas/ErrorInfo/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid2 = _errs8 === errors;
}
else {
var valid2 = true;
}
if(valid2){
if(data0.details !== undefined){
let data3 = data0.details;
const _errs10 = errors;
if(errors === _errs10){
if(Array.isArray(data3)){
var valid3 = true;
const len0 = data3.length;
for(let i0=0; i0<len0; i0++){
let data4 = data3[i0];
const _errs12 = errors;
if(errors === _errs12){
if(data4 && typeof data4 == "object" && !Array.isArray(data4)){
for(const key2 in data4){
let data5 = data4[key2];
const _errs15 = errors;
const _errs16 = errors;
let valid5 = false;
const _errs17 = errors;
if(typeof data5 !== "string"){
const err0 = {instancePath:instancePath+"/error/details/" + i0+"/" + key2.replace(/~/g, "~0").replace(/\//g, "~1"),schemaPath:"#/components/schemas/ErrorInfo/properties/details/items/additionalProperties/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
var _valid0 = _errs17 === errors;
valid5 = valid5 || _valid0;
if(!valid5){
const _errs19 = errors;
if(!((typeof data5 == "number") && (!(data5 % 1) && !isNaN(data5)))){
const err1 = {instancePath:instancePath+"/error/details/" + i0+"/" + key2.replace(/~/g, "~0").replace(/\//g, "~1"),schemaPath:"#/components/schemas/ErrorInfo/properties/details/items/additionalProperties/anyOf/1/type",keyword:"type",params:{type: "integer"},message:"must be integer"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
var _valid0 = _errs19 === errors;
valid5 = valid5 || _valid0;
}
if(!valid5){
const err2 = {instancePath:instancePath+"/error/details/" + i0+"/" + key2.replace(/~/g, "~0").replace(/\//g, "~1"),schemaPath:"#/components/schemas/ErrorInfo/properties/details/items/additionalProperties/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
validate21.errors = vErrors;
return false;
}
else {
errors = _errs16;
if(vErrors !== null){
if(_errs16){
vErrors.length = _errs16;
}
else {
vErrors = null;
}
}
}
var valid4 = _errs15 === errors;
if(!valid4){
break;
}
}
}
else {
validate21.errors = [{instancePath:instancePath+"/error/details/" + i0,schemaPath:"#/components/schemas/ErrorInfo/properties/details/items/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid3 = _errs12 === errors;
if(!valid3){
break;
}
}
}
else {
validate21.errors = [{instancePath:instancePath+"/error/details",schemaPath:"#/components/schemas/ErrorInfo/properties/details/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid2 = _errs10 === errors;
}
else {
var valid2 = true;
}
}
}
}
}
}
else {
validate21.errors = [{instancePath:instancePath+"/error",schemaPath:"#/components/schemas/ErrorInfo/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.request_id !== undefined){
const _errs21 = errors;
if(typeof data.request_id !== "string"){
validate21.errors = [{instancePath:instancePath+"/request_id",schemaPath:"#/properties/request_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs21 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
else {
validate21.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate21.errors = vErrors;
return errors === 0;
}

export const JsonResult = validate22;
const schema27 = {"properties":{"text":{"type":"string","title":"Text"},"input_bytes":{"type":"integer","title":"Input Bytes"},"output_bytes":{"type":"integer","title":"Output Bytes"}},"additionalProperties":false,"type":"object","required":["text","input_bytes","output_bytes"],"title":"JsonResult"};

function validate22(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((data.text === undefined) && (missing0 = "text")) || ((data.input_bytes === undefined) && (missing0 = "input_bytes"))) || ((data.output_bytes === undefined) && (missing0 = "output_bytes"))){
validate22.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(((key0 === "text") || (key0 === "input_bytes")) || (key0 === "output_bytes"))){
validate22.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.text !== undefined){
const _errs2 = errors;
if(typeof data.text !== "string"){
validate22.errors = [{instancePath:instancePath+"/text",schemaPath:"#/properties/text/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.input_bytes !== undefined){
let data1 = data.input_bytes;
const _errs4 = errors;
if(!((typeof data1 == "number") && (!(data1 % 1) && !isNaN(data1)))){
validate22.errors = [{instancePath:instancePath+"/input_bytes",schemaPath:"#/properties/input_bytes/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.output_bytes !== undefined){
let data2 = data.output_bytes;
const _errs6 = errors;
if(!((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2)))){
validate22.errors = [{instancePath:instancePath+"/output_bytes",schemaPath:"#/properties/output_bytes/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
else {
validate22.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate22.errors = vErrors;
return errors === 0;
}

export const SessionInfo = validate23;
const schema28 = {"properties":{"csrf_token":{"type":"string","title":"Csrf Token"},"expires_in":{"type":"integer","title":"Expires In"}},"additionalProperties":false,"type":"object","required":["csrf_token","expires_in"],"title":"SessionInfo"};

function validate23(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((data.csrf_token === undefined) && (missing0 = "csrf_token")) || ((data.expires_in === undefined) && (missing0 = "expires_in"))){
validate23.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((key0 === "csrf_token") || (key0 === "expires_in"))){
validate23.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.csrf_token !== undefined){
const _errs2 = errors;
if(typeof data.csrf_token !== "string"){
validate23.errors = [{instancePath:instancePath+"/csrf_token",schemaPath:"#/properties/csrf_token/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.expires_in !== undefined){
let data1 = data.expires_in;
const _errs4 = errors;
if(!((typeof data1 == "number") && (!(data1 % 1) && !isNaN(data1)))){
validate23.errors = [{instancePath:instancePath+"/expires_in",schemaPath:"#/properties/expires_in/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
else {
validate23.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate23.errors = vErrors;
return errors === 0;
}

export const Health = validate24;
const schema29 = {"properties":{"status":{"type":"string","enum":["ok","ready"],"title":"Status"},"version":{"type":"string","title":"Version"}},"additionalProperties":false,"type":"object","required":["status","version"],"title":"Health"};

function validate24(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((data.status === undefined) && (missing0 = "status")) || ((data.version === undefined) && (missing0 = "version"))){
validate24.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((key0 === "status") || (key0 === "version"))){
validate24.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.status !== undefined){
let data0 = data.status;
const _errs2 = errors;
if(typeof data0 !== "string"){
validate24.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!((data0 === "ok") || (data0 === "ready"))){
validate24.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/enum",keyword:"enum",params:{allowedValues: schema29.properties.status.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.version !== undefined){
const _errs4 = errors;
if(typeof data.version !== "string"){
validate24.errors = [{instancePath:instancePath+"/version",schemaPath:"#/properties/version/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
else {
validate24.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate24.errors = vErrors;
return errors === 0;
}

export const Preferences = validate25;
const schema30 = {"properties":{"version":{"type":"integer","const":1,"title":"Version","default":1},"theme":{"type":"string","enum":["light","dark"],"title":"Theme","default":"light"},"favorite_tools":{"items":{"type":"string","pattern":"^[a-z][a-z0-9]*(-[a-z0-9]+)*$"},"type":"array","maxItems":12,"title":"Favorite Tools"}},"additionalProperties":false,"type":"object","title":"Preferences"};

function validate25(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
const _errs1 = errors;
for(const key0 in data){
if(!(((key0 === "version") || (key0 === "theme")) || (key0 === "favorite_tools"))){
validate25.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.version !== undefined){
let data0 = data.version;
const _errs2 = errors;
if(!((typeof data0 == "number") && (!(data0 % 1) && !isNaN(data0)))){
validate25.errors = [{instancePath:instancePath+"/version",schemaPath:"#/properties/version/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
if(1 !== data0){
validate25.errors = [{instancePath:instancePath+"/version",schemaPath:"#/properties/version/const",keyword:"const",params:{allowedValue: 1},message:"must be equal to constant"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.theme !== undefined){
let data1 = data.theme;
const _errs4 = errors;
if(typeof data1 !== "string"){
validate25.errors = [{instancePath:instancePath+"/theme",schemaPath:"#/properties/theme/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!((data1 === "light") || (data1 === "dark"))){
validate25.errors = [{instancePath:instancePath+"/theme",schemaPath:"#/properties/theme/enum",keyword:"enum",params:{allowedValues: schema30.properties.theme.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.favorite_tools !== undefined){
let data2 = data.favorite_tools;
const _errs6 = errors;
if(errors === _errs6){
if(Array.isArray(data2)){
if(data2.length > 12){
validate25.errors = [{instancePath:instancePath+"/favorite_tools",schemaPath:"#/properties/favorite_tools/maxItems",keyword:"maxItems",params:{limit: 12},message:"must NOT have more than 12 items"}];
return false;
}
else {
var valid1 = true;
const len0 = data2.length;
for(let i0=0; i0<len0; i0++){
let data3 = data2[i0];
const _errs8 = errors;
if(errors === _errs8){
if(typeof data3 === "string"){
if(!pattern0.test(data3)){
validate25.errors = [{instancePath:instancePath+"/favorite_tools/" + i0,schemaPath:"#/properties/favorite_tools/items/pattern",keyword:"pattern",params:{pattern: "^[a-z][a-z0-9]*(-[a-z0-9]+)*$"},message:"must match pattern \""+"^[a-z][a-z0-9]*(-[a-z0-9]+)*$"+"\""}];
return false;
}
}
else {
validate25.errors = [{instancePath:instancePath+"/favorite_tools/" + i0,schemaPath:"#/properties/favorite_tools/items/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid1 = _errs8 === errors;
if(!valid1){
break;
}
}
}
}
else {
validate25.errors = [{instancePath:instancePath+"/favorite_tools",schemaPath:"#/properties/favorite_tools/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
else {
validate25.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate25.errors = vErrors;
return errors === 0;
}

export const AiConnection = validate26;
const schema31 = {"properties":{"command":{"type":"string","title":"Command"},"args":{"items":{"type":"string"},"type":"array","title":"Args"},"env":{"additionalProperties":{"type":"string"},"type":"object","title":"Env"}},"additionalProperties":false,"type":"object","required":["command","args","env"],"title":"AiConnection"};

function validate26(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((data.command === undefined) && (missing0 = "command")) || ((data.args === undefined) && (missing0 = "args"))) || ((data.env === undefined) && (missing0 = "env"))){
validate26.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(((key0 === "command") || (key0 === "args")) || (key0 === "env"))){
validate26.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.command !== undefined){
const _errs2 = errors;
if(typeof data.command !== "string"){
validate26.errors = [{instancePath:instancePath+"/command",schemaPath:"#/properties/command/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.args !== undefined){
let data1 = data.args;
const _errs4 = errors;
if(errors === _errs4){
if(Array.isArray(data1)){
var valid1 = true;
const len0 = data1.length;
for(let i0=0; i0<len0; i0++){
const _errs6 = errors;
if(typeof data1[i0] !== "string"){
validate26.errors = [{instancePath:instancePath+"/args/" + i0,schemaPath:"#/properties/args/items/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid1 = _errs6 === errors;
if(!valid1){
break;
}
}
}
else {
validate26.errors = [{instancePath:instancePath+"/args",schemaPath:"#/properties/args/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.env !== undefined){
let data3 = data.env;
const _errs8 = errors;
if(errors === _errs8){
if(data3 && typeof data3 == "object" && !Array.isArray(data3)){
for(const key1 in data3){
const _errs11 = errors;
if(typeof data3[key1] !== "string"){
validate26.errors = [{instancePath:instancePath+"/env/" + key1.replace(/~/g, "~0").replace(/\//g, "~1"),schemaPath:"#/properties/env/additionalProperties/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid2 = _errs11 === errors;
if(!valid2){
break;
}
}
}
else {
validate26.errors = [{instancePath:instancePath+"/env",schemaPath:"#/properties/env/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
else {
validate26.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate26.errors = vErrors;
return errors === 0;
}

export const DiffResult = validate27;
const schema32 = {"properties":{"text":{"type":"string","title":"Text"},"identical":{"type":"boolean","title":"Identical"},"added_lines":{"type":"integer","title":"Added Lines"},"removed_lines":{"type":"integer","title":"Removed Lines"}},"additionalProperties":false,"type":"object","required":["text","identical","added_lines","removed_lines"],"title":"DiffResult"};

function validate27(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((((data.text === undefined) && (missing0 = "text")) || ((data.identical === undefined) && (missing0 = "identical"))) || ((data.added_lines === undefined) && (missing0 = "added_lines"))) || ((data.removed_lines === undefined) && (missing0 = "removed_lines"))){
validate27.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((((key0 === "text") || (key0 === "identical")) || (key0 === "added_lines")) || (key0 === "removed_lines"))){
validate27.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.text !== undefined){
const _errs2 = errors;
if(typeof data.text !== "string"){
validate27.errors = [{instancePath:instancePath+"/text",schemaPath:"#/properties/text/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.identical !== undefined){
const _errs4 = errors;
if(typeof data.identical !== "boolean"){
validate27.errors = [{instancePath:instancePath+"/identical",schemaPath:"#/properties/identical/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.added_lines !== undefined){
let data2 = data.added_lines;
const _errs6 = errors;
if(!((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2)))){
validate27.errors = [{instancePath:instancePath+"/added_lines",schemaPath:"#/properties/added_lines/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.removed_lines !== undefined){
let data3 = data.removed_lines;
const _errs8 = errors;
if(!((typeof data3 == "number") && (!(data3 % 1) && !isNaN(data3)))){
validate27.errors = [{instancePath:instancePath+"/removed_lines",schemaPath:"#/properties/removed_lines/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
else {
validate27.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate27.errors = vErrors;
return errors === 0;
}

export const JsonLinesResult = validate28;
const schema33 = {"properties":{"text":{"type":"string","title":"Text"},"records":{"type":"integer","title":"Records"}},"additionalProperties":false,"type":"object","required":["text","records"],"title":"JsonLinesResult"};

function validate28(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((data.text === undefined) && (missing0 = "text")) || ((data.records === undefined) && (missing0 = "records"))){
validate28.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((key0 === "text") || (key0 === "records"))){
validate28.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.text !== undefined){
const _errs2 = errors;
if(typeof data.text !== "string"){
validate28.errors = [{instancePath:instancePath+"/text",schemaPath:"#/properties/text/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.records !== undefined){
let data1 = data.records;
const _errs4 = errors;
if(!((typeof data1 == "number") && (!(data1 % 1) && !isNaN(data1)))){
validate28.errors = [{instancePath:instancePath+"/records",schemaPath:"#/properties/records/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
else {
validate28.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate28.errors = vErrors;
return errors === 0;
}

export const CodecResult = validate29;
const schema34 = {"properties":{"text":{"type":"string","title":"Text"},"input_bytes":{"type":"integer","title":"Input Bytes"},"output_bytes":{"type":"integer","title":"Output Bytes"}},"additionalProperties":false,"type":"object","required":["text","input_bytes","output_bytes"],"title":"CodecResult"};

function validate29(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((data.text === undefined) && (missing0 = "text")) || ((data.input_bytes === undefined) && (missing0 = "input_bytes"))) || ((data.output_bytes === undefined) && (missing0 = "output_bytes"))){
validate29.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(((key0 === "text") || (key0 === "input_bytes")) || (key0 === "output_bytes"))){
validate29.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.text !== undefined){
const _errs2 = errors;
if(typeof data.text !== "string"){
validate29.errors = [{instancePath:instancePath+"/text",schemaPath:"#/properties/text/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.input_bytes !== undefined){
let data1 = data.input_bytes;
const _errs4 = errors;
if(!((typeof data1 == "number") && (!(data1 % 1) && !isNaN(data1)))){
validate29.errors = [{instancePath:instancePath+"/input_bytes",schemaPath:"#/properties/input_bytes/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.output_bytes !== undefined){
let data2 = data.output_bytes;
const _errs6 = errors;
if(!((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2)))){
validate29.errors = [{instancePath:instancePath+"/output_bytes",schemaPath:"#/properties/output_bytes/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
else {
validate29.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate29.errors = vErrors;
return errors === 0;
}

export const CodexStatus = validate30;
const schema35 = {"properties":{"available":{"type":"boolean","title":"Available"},"configured":{"type":"boolean","title":"Configured"},"matching":{"type":"boolean","title":"Matching"},"message":{"type":"string","title":"Message"},"configuration":{"type":"string","title":"Configuration"}},"additionalProperties":false,"type":"object","required":["available","configured","matching","message","configuration"],"title":"CodexStatus"};

function validate30(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((((data.available === undefined) && (missing0 = "available")) || ((data.configured === undefined) && (missing0 = "configured"))) || ((data.matching === undefined) && (missing0 = "matching"))) || ((data.message === undefined) && (missing0 = "message"))) || ((data.configuration === undefined) && (missing0 = "configuration"))){
validate30.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(((((key0 === "available") || (key0 === "configured")) || (key0 === "matching")) || (key0 === "message")) || (key0 === "configuration"))){
validate30.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.available !== undefined){
const _errs2 = errors;
if(typeof data.available !== "boolean"){
validate30.errors = [{instancePath:instancePath+"/available",schemaPath:"#/properties/available/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.configured !== undefined){
const _errs4 = errors;
if(typeof data.configured !== "boolean"){
validate30.errors = [{instancePath:instancePath+"/configured",schemaPath:"#/properties/configured/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.matching !== undefined){
const _errs6 = errors;
if(typeof data.matching !== "boolean"){
validate30.errors = [{instancePath:instancePath+"/matching",schemaPath:"#/properties/matching/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.message !== undefined){
const _errs8 = errors;
if(typeof data.message !== "string"){
validate30.errors = [{instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.configuration !== undefined){
const _errs10 = errors;
if(typeof data.configuration !== "string"){
validate30.errors = [{instancePath:instancePath+"/configuration",schemaPath:"#/properties/configuration/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs10 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
}
else {
validate30.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate30.errors = vErrors;
return errors === 0;
}

export const ConnectionTest = validate31;
const schema36 = {"properties":{"connected":{"type":"boolean","const":true,"title":"Connected","default":true},"tool_count":{"type":"integer","title":"Tool Count"},"tested_operations":{"items":{"type":"string"},"type":"array","title":"Tested Operations"},"message":{"type":"string","title":"Message"}},"additionalProperties":false,"type":"object","required":["tool_count","tested_operations","message"],"title":"ConnectionTest"};

function validate31(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((data.tool_count === undefined) && (missing0 = "tool_count")) || ((data.tested_operations === undefined) && (missing0 = "tested_operations"))) || ((data.message === undefined) && (missing0 = "message"))){
validate31.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((((key0 === "connected") || (key0 === "tool_count")) || (key0 === "tested_operations")) || (key0 === "message"))){
validate31.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.connected !== undefined){
let data0 = data.connected;
const _errs2 = errors;
if(typeof data0 !== "boolean"){
validate31.errors = [{instancePath:instancePath+"/connected",schemaPath:"#/properties/connected/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
if(true !== data0){
validate31.errors = [{instancePath:instancePath+"/connected",schemaPath:"#/properties/connected/const",keyword:"const",params:{allowedValue: true},message:"must be equal to constant"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.tool_count !== undefined){
let data1 = data.tool_count;
const _errs4 = errors;
if(!((typeof data1 == "number") && (!(data1 % 1) && !isNaN(data1)))){
validate31.errors = [{instancePath:instancePath+"/tool_count",schemaPath:"#/properties/tool_count/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.tested_operations !== undefined){
let data2 = data.tested_operations;
const _errs6 = errors;
if(errors === _errs6){
if(Array.isArray(data2)){
var valid1 = true;
const len0 = data2.length;
for(let i0=0; i0<len0; i0++){
const _errs8 = errors;
if(typeof data2[i0] !== "string"){
validate31.errors = [{instancePath:instancePath+"/tested_operations/" + i0,schemaPath:"#/properties/tested_operations/items/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid1 = _errs8 === errors;
if(!valid1){
break;
}
}
}
else {
validate31.errors = [{instancePath:instancePath+"/tested_operations",schemaPath:"#/properties/tested_operations/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.message !== undefined){
const _errs10 = errors;
if(typeof data.message !== "string"){
validate31.errors = [{instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs10 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
else {
validate31.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate31.errors = vErrors;
return errors === 0;
}

export const Artifact = validate32;
const schema37 = {"properties":{"artifact_id":{"type":"string","pattern":"^[a-f0-9]{32}$","title":"Artifact Id"},"name":{"type":"string","title":"Name"},"size":{"type":"integer","title":"Size"},"media_type":{"type":"string","title":"Media Type"},"info":{"$ref":"#/components/schemas/MediaInfo"},"shared_with_ai":{"type":"boolean","title":"Shared With Ai","default":false},"source_type":{"type":"string","enum":["managed","local"],"title":"Source Type","description":"managed 为资源库副本；local 为本机原文件只读引用","default":"managed"},"persistent":{"type":"boolean","title":"Persistent","description":"资源库副本是否长期保留；本机原文件引用始终保留至手动移除","default":false},"available":{"type":"boolean","title":"Available","description":"源文件当前是否可读取","default":true}},"additionalProperties":false,"type":"object","required":["artifact_id","name","size","media_type","info"],"title":"Artifact"};
const schema38 = {"properties":{"kind":{"type":"string","enum":["image","video","audio","subtitle"],"title":"Kind"},"width":{"type":"integer","title":"Width","default":0},"height":{"type":"integer","title":"Height","default":0},"duration":{"type":"number","title":"Duration","default":0},"has_audio":{"type":"boolean","title":"Has Audio","default":false},"frame_rate":{"type":"number","minimum":0,"title":"Frame Rate","description":"视频平均帧率；旧记录或未知帧率为 0，组合输出回退到 30 fps","default":0}},"additionalProperties":false,"type":"object","required":["kind"],"title":"MediaInfo"};
const pattern7 = new RegExp("^[a-f0-9]{32}$", "u");

function validate32(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((((data.artifact_id === undefined) && (missing0 = "artifact_id")) || ((data.name === undefined) && (missing0 = "name"))) || ((data.size === undefined) && (missing0 = "size"))) || ((data.media_type === undefined) && (missing0 = "media_type"))) || ((data.info === undefined) && (missing0 = "info"))){
validate32.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(func2.call(schema37.properties, key0))){
validate32.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.artifact_id !== undefined){
let data0 = data.artifact_id;
const _errs2 = errors;
if(errors === _errs2){
if(typeof data0 === "string"){
if(!pattern7.test(data0)){
validate32.errors = [{instancePath:instancePath+"/artifact_id",schemaPath:"#/properties/artifact_id/pattern",keyword:"pattern",params:{pattern: "^[a-f0-9]{32}$"},message:"must match pattern \""+"^[a-f0-9]{32}$"+"\""}];
return false;
}
}
else {
validate32.errors = [{instancePath:instancePath+"/artifact_id",schemaPath:"#/properties/artifact_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.name !== undefined){
const _errs4 = errors;
if(typeof data.name !== "string"){
validate32.errors = [{instancePath:instancePath+"/name",schemaPath:"#/properties/name/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.size !== undefined){
let data2 = data.size;
const _errs6 = errors;
if(!((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2)))){
validate32.errors = [{instancePath:instancePath+"/size",schemaPath:"#/properties/size/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.media_type !== undefined){
const _errs8 = errors;
if(typeof data.media_type !== "string"){
validate32.errors = [{instancePath:instancePath+"/media_type",schemaPath:"#/properties/media_type/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.info !== undefined){
let data4 = data.info;
const _errs10 = errors;
const _errs11 = errors;
if(errors === _errs11){
if(data4 && typeof data4 == "object" && !Array.isArray(data4)){
let missing1;
if((data4.kind === undefined) && (missing1 = "kind")){
validate32.errors = [{instancePath:instancePath+"/info",schemaPath:"#/components/schemas/MediaInfo/required",keyword:"required",params:{missingProperty: missing1},message:"must have required property '"+missing1+"'"}];
return false;
}
else {
const _errs13 = errors;
for(const key1 in data4){
if(!((((((key1 === "kind") || (key1 === "width")) || (key1 === "height")) || (key1 === "duration")) || (key1 === "has_audio")) || (key1 === "frame_rate"))){
validate32.errors = [{instancePath:instancePath+"/info",schemaPath:"#/components/schemas/MediaInfo/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs13 === errors){
if(data4.kind !== undefined){
let data5 = data4.kind;
const _errs14 = errors;
if(typeof data5 !== "string"){
validate32.errors = [{instancePath:instancePath+"/info/kind",schemaPath:"#/components/schemas/MediaInfo/properties/kind/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!((((data5 === "image") || (data5 === "video")) || (data5 === "audio")) || (data5 === "subtitle"))){
validate32.errors = [{instancePath:instancePath+"/info/kind",schemaPath:"#/components/schemas/MediaInfo/properties/kind/enum",keyword:"enum",params:{allowedValues: schema38.properties.kind.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid2 = _errs14 === errors;
}
else {
var valid2 = true;
}
if(valid2){
if(data4.width !== undefined){
let data6 = data4.width;
const _errs16 = errors;
if(!((typeof data6 == "number") && (!(data6 % 1) && !isNaN(data6)))){
validate32.errors = [{instancePath:instancePath+"/info/width",schemaPath:"#/components/schemas/MediaInfo/properties/width/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid2 = _errs16 === errors;
}
else {
var valid2 = true;
}
if(valid2){
if(data4.height !== undefined){
let data7 = data4.height;
const _errs18 = errors;
if(!((typeof data7 == "number") && (!(data7 % 1) && !isNaN(data7)))){
validate32.errors = [{instancePath:instancePath+"/info/height",schemaPath:"#/components/schemas/MediaInfo/properties/height/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid2 = _errs18 === errors;
}
else {
var valid2 = true;
}
if(valid2){
if(data4.duration !== undefined){
const _errs20 = errors;
if(!(typeof data4.duration == "number")){
validate32.errors = [{instancePath:instancePath+"/info/duration",schemaPath:"#/components/schemas/MediaInfo/properties/duration/type",keyword:"type",params:{type: "number"},message:"must be number"}];
return false;
}
var valid2 = _errs20 === errors;
}
else {
var valid2 = true;
}
if(valid2){
if(data4.has_audio !== undefined){
const _errs22 = errors;
if(typeof data4.has_audio !== "boolean"){
validate32.errors = [{instancePath:instancePath+"/info/has_audio",schemaPath:"#/components/schemas/MediaInfo/properties/has_audio/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid2 = _errs22 === errors;
}
else {
var valid2 = true;
}
if(valid2){
if(data4.frame_rate !== undefined){
let data10 = data4.frame_rate;
const _errs24 = errors;
if(errors === _errs24){
if(typeof data10 == "number"){
if(data10 < 0 || isNaN(data10)){
validate32.errors = [{instancePath:instancePath+"/info/frame_rate",schemaPath:"#/components/schemas/MediaInfo/properties/frame_rate/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"}];
return false;
}
}
else {
validate32.errors = [{instancePath:instancePath+"/info/frame_rate",schemaPath:"#/components/schemas/MediaInfo/properties/frame_rate/type",keyword:"type",params:{type: "number"},message:"must be number"}];
return false;
}
}
var valid2 = _errs24 === errors;
}
else {
var valid2 = true;
}
}
}
}
}
}
}
}
}
else {
validate32.errors = [{instancePath:instancePath+"/info",schemaPath:"#/components/schemas/MediaInfo/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid0 = _errs10 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.shared_with_ai !== undefined){
const _errs26 = errors;
if(typeof data.shared_with_ai !== "boolean"){
validate32.errors = [{instancePath:instancePath+"/shared_with_ai",schemaPath:"#/properties/shared_with_ai/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs26 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.source_type !== undefined){
let data12 = data.source_type;
const _errs28 = errors;
if(typeof data12 !== "string"){
validate32.errors = [{instancePath:instancePath+"/source_type",schemaPath:"#/properties/source_type/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!((data12 === "managed") || (data12 === "local"))){
validate32.errors = [{instancePath:instancePath+"/source_type",schemaPath:"#/properties/source_type/enum",keyword:"enum",params:{allowedValues: schema37.properties.source_type.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid0 = _errs28 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.persistent !== undefined){
const _errs30 = errors;
if(typeof data.persistent !== "boolean"){
validate32.errors = [{instancePath:instancePath+"/persistent",schemaPath:"#/properties/persistent/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs30 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.available !== undefined){
const _errs32 = errors;
if(typeof data.available !== "boolean"){
validate32.errors = [{instancePath:instancePath+"/available",schemaPath:"#/properties/available/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs32 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
}
}
}
}
}
else {
validate32.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate32.errors = vErrors;
return errors === 0;
}

export const ArtifactList = validate33;
const schema39 = {"properties":{"items":{"items":{"$ref":"#/components/schemas/Artifact"},"type":"array","title":"Items"}},"additionalProperties":false,"type":"object","required":["items"],"title":"ArtifactList"};

function validate33(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((data.items === undefined) && (missing0 = "items")){
validate33.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(key0 === "items")){
validate33.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.items !== undefined){
let data0 = data.items;
const _errs2 = errors;
if(errors === _errs2){
if(Array.isArray(data0)){
var valid1 = true;
const len0 = data0.length;
for(let i0=0; i0<len0; i0++){
const _errs4 = errors;
if(!(validate32(data0[i0], {instancePath:instancePath+"/items/" + i0,parentData:data0,parentDataProperty:i0,rootData}))){
vErrors = vErrors === null ? validate32.errors : vErrors.concat(validate32.errors);
errors = vErrors.length;
}
var valid1 = _errs4 === errors;
if(!valid1){
break;
}
}
}
else {
validate33.errors = [{instancePath:instancePath+"/items",schemaPath:"#/properties/items/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
}
}
}
}
else {
validate33.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate33.errors = vErrors;
return errors === 0;
}

export const Job = validate35;
const schema40 = {"properties":{"job_id":{"type":"string","pattern":"^[a-f0-9]{32}$","title":"Job Id"},"tool_id":{"type":"string","title":"Tool Id"},"operation_id":{"anyOf":[{"type":"string","enum":["detect-scenes","cutout","install-cutout"]},{"type":"null"}],"title":"Operation Id"},"status":{"type":"string","enum":["queued","running","cancel_requested","succeeded","failed","cancelled","interrupted"],"title":"Status"},"stage":{"type":"string","title":"Stage"},"created_at":{"type":"string","title":"Created At"},"result":{"anyOf":[{"$ref":"#/components/schemas/Artifact"},{"type":"null"}]},"error":{"anyOf":[{"type":"string"},{"type":"null"}],"title":"Error"},"video_scenes":{"anyOf":[{"$ref":"#/components/schemas/VideoSceneResult"},{"type":"null"}]},"speech_processing":{"anyOf":[{"$ref":"#/components/schemas/SpeechProcessing"},{"type":"null"}]},"video_processing":{"anyOf":[{"$ref":"#/components/schemas/VideoProcessing"},{"type":"null"}],"description":"视频完成时的实际编码方式；fallback=true 表示硬件失败后改用 CPU"}},"additionalProperties":false,"type":"object","required":["job_id","tool_id","status","stage","created_at"],"title":"Job"};
const schema41 = {"properties":{"artifact_id":{"type":"string","pattern":"^[a-f0-9]{32}$","title":"Artifact Id"},"duration":{"type":"number","exclusiveMinimum":0,"title":"Duration"},"cuts":{"items":{"type":"number"},"type":"array","maxItems":500,"title":"Cuts"},"truncated":{"type":"boolean","title":"Truncated","default":false}},"additionalProperties":false,"type":"object","required":["artifact_id","duration","cuts"],"title":"VideoSceneResult"};
const schema42 = {"properties":{"engine":{"type":"string","enum":["whisper","edge","qwen"],"title":"Engine"},"device":{"type":"string","enum":["cpu","cuda","online"],"title":"Device"}},"additionalProperties":false,"type":"object","required":["engine","device"],"title":"SpeechProcessing"};
const schema43 = {"properties":{"backend":{"type":"string","enum":["cpu","nvenc","qsv","amf","videotoolbox","vaapi"],"title":"Backend"},"encoder":{"type":"string","title":"Encoder"},"label":{"type":"string","title":"Label"},"fallback":{"type":"boolean","title":"Fallback","default":false}},"additionalProperties":false,"type":"object","required":["backend","encoder","label"],"title":"VideoProcessing"};

function validate35(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((((data.job_id === undefined) && (missing0 = "job_id")) || ((data.tool_id === undefined) && (missing0 = "tool_id"))) || ((data.status === undefined) && (missing0 = "status"))) || ((data.stage === undefined) && (missing0 = "stage"))) || ((data.created_at === undefined) && (missing0 = "created_at"))){
validate35.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(func2.call(schema40.properties, key0))){
validate35.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.job_id !== undefined){
let data0 = data.job_id;
const _errs2 = errors;
if(errors === _errs2){
if(typeof data0 === "string"){
if(!pattern7.test(data0)){
validate35.errors = [{instancePath:instancePath+"/job_id",schemaPath:"#/properties/job_id/pattern",keyword:"pattern",params:{pattern: "^[a-f0-9]{32}$"},message:"must match pattern \""+"^[a-f0-9]{32}$"+"\""}];
return false;
}
}
else {
validate35.errors = [{instancePath:instancePath+"/job_id",schemaPath:"#/properties/job_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.tool_id !== undefined){
const _errs4 = errors;
if(typeof data.tool_id !== "string"){
validate35.errors = [{instancePath:instancePath+"/tool_id",schemaPath:"#/properties/tool_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.operation_id !== undefined){
let data2 = data.operation_id;
const _errs6 = errors;
const _errs7 = errors;
let valid1 = false;
const _errs8 = errors;
if(typeof data2 !== "string"){
const err0 = {instancePath:instancePath+"/operation_id",schemaPath:"#/properties/operation_id/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
if(!(((data2 === "detect-scenes") || (data2 === "cutout")) || (data2 === "install-cutout"))){
const err1 = {instancePath:instancePath+"/operation_id",schemaPath:"#/properties/operation_id/anyOf/0/enum",keyword:"enum",params:{allowedValues: schema40.properties.operation_id.anyOf[0].enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
var _valid0 = _errs8 === errors;
valid1 = valid1 || _valid0;
if(!valid1){
const _errs10 = errors;
if(data2 !== null){
const err2 = {instancePath:instancePath+"/operation_id",schemaPath:"#/properties/operation_id/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
}
var _valid0 = _errs10 === errors;
valid1 = valid1 || _valid0;
}
if(!valid1){
const err3 = {instancePath:instancePath+"/operation_id",schemaPath:"#/properties/operation_id/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
validate35.errors = vErrors;
return false;
}
else {
errors = _errs7;
if(vErrors !== null){
if(_errs7){
vErrors.length = _errs7;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.status !== undefined){
let data3 = data.status;
const _errs12 = errors;
if(typeof data3 !== "string"){
validate35.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!(((((((data3 === "queued") || (data3 === "running")) || (data3 === "cancel_requested")) || (data3 === "succeeded")) || (data3 === "failed")) || (data3 === "cancelled")) || (data3 === "interrupted"))){
validate35.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/enum",keyword:"enum",params:{allowedValues: schema40.properties.status.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid0 = _errs12 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.stage !== undefined){
const _errs14 = errors;
if(typeof data.stage !== "string"){
validate35.errors = [{instancePath:instancePath+"/stage",schemaPath:"#/properties/stage/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs14 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.created_at !== undefined){
const _errs16 = errors;
if(typeof data.created_at !== "string"){
validate35.errors = [{instancePath:instancePath+"/created_at",schemaPath:"#/properties/created_at/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs16 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.result !== undefined){
let data6 = data.result;
const _errs18 = errors;
const _errs19 = errors;
let valid2 = false;
const _errs20 = errors;
if(!(validate32(data6, {instancePath:instancePath+"/result",parentData:data,parentDataProperty:"result",rootData}))){
vErrors = vErrors === null ? validate32.errors : vErrors.concat(validate32.errors);
errors = vErrors.length;
}
var _valid1 = _errs20 === errors;
valid2 = valid2 || _valid1;
if(!valid2){
const _errs21 = errors;
if(data6 !== null){
const err4 = {instancePath:instancePath+"/result",schemaPath:"#/properties/result/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
}
var _valid1 = _errs21 === errors;
valid2 = valid2 || _valid1;
}
if(!valid2){
const err5 = {instancePath:instancePath+"/result",schemaPath:"#/properties/result/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
validate35.errors = vErrors;
return false;
}
else {
errors = _errs19;
if(vErrors !== null){
if(_errs19){
vErrors.length = _errs19;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs18 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.error !== undefined){
let data7 = data.error;
const _errs23 = errors;
const _errs24 = errors;
let valid3 = false;
const _errs25 = errors;
if(typeof data7 !== "string"){
const err6 = {instancePath:instancePath+"/error",schemaPath:"#/properties/error/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
var _valid2 = _errs25 === errors;
valid3 = valid3 || _valid2;
if(!valid3){
const _errs27 = errors;
if(data7 !== null){
const err7 = {instancePath:instancePath+"/error",schemaPath:"#/properties/error/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
var _valid2 = _errs27 === errors;
valid3 = valid3 || _valid2;
}
if(!valid3){
const err8 = {instancePath:instancePath+"/error",schemaPath:"#/properties/error/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
validate35.errors = vErrors;
return false;
}
else {
errors = _errs24;
if(vErrors !== null){
if(_errs24){
vErrors.length = _errs24;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs23 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.video_scenes !== undefined){
let data8 = data.video_scenes;
const _errs29 = errors;
const _errs30 = errors;
let valid4 = false;
const _errs31 = errors;
const _errs32 = errors;
if(errors === _errs32){
if(data8 && typeof data8 == "object" && !Array.isArray(data8)){
let missing1;
if((((data8.artifact_id === undefined) && (missing1 = "artifact_id")) || ((data8.duration === undefined) && (missing1 = "duration"))) || ((data8.cuts === undefined) && (missing1 = "cuts"))){
const err9 = {instancePath:instancePath+"/video_scenes",schemaPath:"#/components/schemas/VideoSceneResult/required",keyword:"required",params:{missingProperty: missing1},message:"must have required property '"+missing1+"'"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
else {
const _errs34 = errors;
for(const key1 in data8){
if(!((((key1 === "artifact_id") || (key1 === "duration")) || (key1 === "cuts")) || (key1 === "truncated"))){
const err10 = {instancePath:instancePath+"/video_scenes",schemaPath:"#/components/schemas/VideoSceneResult/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
break;
}
}
if(_errs34 === errors){
if(data8.artifact_id !== undefined){
let data9 = data8.artifact_id;
const _errs35 = errors;
if(errors === _errs35){
if(typeof data9 === "string"){
if(!pattern7.test(data9)){
const err11 = {instancePath:instancePath+"/video_scenes/artifact_id",schemaPath:"#/components/schemas/VideoSceneResult/properties/artifact_id/pattern",keyword:"pattern",params:{pattern: "^[a-f0-9]{32}$"},message:"must match pattern \""+"^[a-f0-9]{32}$"+"\""};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
}
else {
const err12 = {instancePath:instancePath+"/video_scenes/artifact_id",schemaPath:"#/components/schemas/VideoSceneResult/properties/artifact_id/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
}
var valid6 = _errs35 === errors;
}
else {
var valid6 = true;
}
if(valid6){
if(data8.duration !== undefined){
let data10 = data8.duration;
const _errs37 = errors;
if(errors === _errs37){
if(typeof data10 == "number"){
if(data10 <= 0 || isNaN(data10)){
const err13 = {instancePath:instancePath+"/video_scenes/duration",schemaPath:"#/components/schemas/VideoSceneResult/properties/duration/exclusiveMinimum",keyword:"exclusiveMinimum",params:{comparison: ">", limit: 0},message:"must be > 0"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
}
else {
const err14 = {instancePath:instancePath+"/video_scenes/duration",schemaPath:"#/components/schemas/VideoSceneResult/properties/duration/type",keyword:"type",params:{type: "number"},message:"must be number"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
}
var valid6 = _errs37 === errors;
}
else {
var valid6 = true;
}
if(valid6){
if(data8.cuts !== undefined){
let data11 = data8.cuts;
const _errs39 = errors;
if(errors === _errs39){
if(Array.isArray(data11)){
if(data11.length > 500){
const err15 = {instancePath:instancePath+"/video_scenes/cuts",schemaPath:"#/components/schemas/VideoSceneResult/properties/cuts/maxItems",keyword:"maxItems",params:{limit: 500},message:"must NOT have more than 500 items"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
else {
var valid7 = true;
const len0 = data11.length;
for(let i0=0; i0<len0; i0++){
const _errs41 = errors;
if(!(typeof data11[i0] == "number")){
const err16 = {instancePath:instancePath+"/video_scenes/cuts/" + i0,schemaPath:"#/components/schemas/VideoSceneResult/properties/cuts/items/type",keyword:"type",params:{type: "number"},message:"must be number"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
var valid7 = _errs41 === errors;
if(!valid7){
break;
}
}
}
}
else {
const err17 = {instancePath:instancePath+"/video_scenes/cuts",schemaPath:"#/components/schemas/VideoSceneResult/properties/cuts/type",keyword:"type",params:{type: "array"},message:"must be array"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
}
}
var valid6 = _errs39 === errors;
}
else {
var valid6 = true;
}
if(valid6){
if(data8.truncated !== undefined){
const _errs43 = errors;
if(typeof data8.truncated !== "boolean"){
const err18 = {instancePath:instancePath+"/video_scenes/truncated",schemaPath:"#/components/schemas/VideoSceneResult/properties/truncated/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"};
if(vErrors === null){
vErrors = [err18];
}
else {
vErrors.push(err18);
}
errors++;
}
var valid6 = _errs43 === errors;
}
else {
var valid6 = true;
}
}
}
}
}
}
}
else {
const err19 = {instancePath:instancePath+"/video_scenes",schemaPath:"#/components/schemas/VideoSceneResult/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err19];
}
else {
vErrors.push(err19);
}
errors++;
}
}
var _valid3 = _errs31 === errors;
valid4 = valid4 || _valid3;
if(!valid4){
const _errs45 = errors;
if(data8 !== null){
const err20 = {instancePath:instancePath+"/video_scenes",schemaPath:"#/properties/video_scenes/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err20];
}
else {
vErrors.push(err20);
}
errors++;
}
var _valid3 = _errs45 === errors;
valid4 = valid4 || _valid3;
}
if(!valid4){
const err21 = {instancePath:instancePath+"/video_scenes",schemaPath:"#/properties/video_scenes/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err21];
}
else {
vErrors.push(err21);
}
errors++;
validate35.errors = vErrors;
return false;
}
else {
errors = _errs30;
if(vErrors !== null){
if(_errs30){
vErrors.length = _errs30;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs29 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.speech_processing !== undefined){
let data14 = data.speech_processing;
const _errs47 = errors;
const _errs48 = errors;
let valid8 = false;
const _errs49 = errors;
const _errs50 = errors;
if(errors === _errs50){
if(data14 && typeof data14 == "object" && !Array.isArray(data14)){
let missing2;
if(((data14.engine === undefined) && (missing2 = "engine")) || ((data14.device === undefined) && (missing2 = "device"))){
const err22 = {instancePath:instancePath+"/speech_processing",schemaPath:"#/components/schemas/SpeechProcessing/required",keyword:"required",params:{missingProperty: missing2},message:"must have required property '"+missing2+"'"};
if(vErrors === null){
vErrors = [err22];
}
else {
vErrors.push(err22);
}
errors++;
}
else {
const _errs52 = errors;
for(const key2 in data14){
if(!((key2 === "engine") || (key2 === "device"))){
const err23 = {instancePath:instancePath+"/speech_processing",schemaPath:"#/components/schemas/SpeechProcessing/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key2},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err23];
}
else {
vErrors.push(err23);
}
errors++;
break;
}
}
if(_errs52 === errors){
if(data14.engine !== undefined){
let data15 = data14.engine;
const _errs53 = errors;
if(typeof data15 !== "string"){
const err24 = {instancePath:instancePath+"/speech_processing/engine",schemaPath:"#/components/schemas/SpeechProcessing/properties/engine/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err24];
}
else {
vErrors.push(err24);
}
errors++;
}
if(!(((data15 === "whisper") || (data15 === "edge")) || (data15 === "qwen"))){
const err25 = {instancePath:instancePath+"/speech_processing/engine",schemaPath:"#/components/schemas/SpeechProcessing/properties/engine/enum",keyword:"enum",params:{allowedValues: schema42.properties.engine.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err25];
}
else {
vErrors.push(err25);
}
errors++;
}
var valid10 = _errs53 === errors;
}
else {
var valid10 = true;
}
if(valid10){
if(data14.device !== undefined){
let data16 = data14.device;
const _errs55 = errors;
if(typeof data16 !== "string"){
const err26 = {instancePath:instancePath+"/speech_processing/device",schemaPath:"#/components/schemas/SpeechProcessing/properties/device/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err26];
}
else {
vErrors.push(err26);
}
errors++;
}
if(!(((data16 === "cpu") || (data16 === "cuda")) || (data16 === "online"))){
const err27 = {instancePath:instancePath+"/speech_processing/device",schemaPath:"#/components/schemas/SpeechProcessing/properties/device/enum",keyword:"enum",params:{allowedValues: schema42.properties.device.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err27];
}
else {
vErrors.push(err27);
}
errors++;
}
var valid10 = _errs55 === errors;
}
else {
var valid10 = true;
}
}
}
}
}
else {
const err28 = {instancePath:instancePath+"/speech_processing",schemaPath:"#/components/schemas/SpeechProcessing/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err28];
}
else {
vErrors.push(err28);
}
errors++;
}
}
var _valid4 = _errs49 === errors;
valid8 = valid8 || _valid4;
if(!valid8){
const _errs57 = errors;
if(data14 !== null){
const err29 = {instancePath:instancePath+"/speech_processing",schemaPath:"#/properties/speech_processing/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err29];
}
else {
vErrors.push(err29);
}
errors++;
}
var _valid4 = _errs57 === errors;
valid8 = valid8 || _valid4;
}
if(!valid8){
const err30 = {instancePath:instancePath+"/speech_processing",schemaPath:"#/properties/speech_processing/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err30];
}
else {
vErrors.push(err30);
}
errors++;
validate35.errors = vErrors;
return false;
}
else {
errors = _errs48;
if(vErrors !== null){
if(_errs48){
vErrors.length = _errs48;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs47 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.video_processing !== undefined){
let data17 = data.video_processing;
const _errs59 = errors;
const _errs60 = errors;
let valid11 = false;
const _errs61 = errors;
const _errs62 = errors;
if(errors === _errs62){
if(data17 && typeof data17 == "object" && !Array.isArray(data17)){
let missing3;
if((((data17.backend === undefined) && (missing3 = "backend")) || ((data17.encoder === undefined) && (missing3 = "encoder"))) || ((data17.label === undefined) && (missing3 = "label"))){
const err31 = {instancePath:instancePath+"/video_processing",schemaPath:"#/components/schemas/VideoProcessing/required",keyword:"required",params:{missingProperty: missing3},message:"must have required property '"+missing3+"'"};
if(vErrors === null){
vErrors = [err31];
}
else {
vErrors.push(err31);
}
errors++;
}
else {
const _errs64 = errors;
for(const key3 in data17){
if(!((((key3 === "backend") || (key3 === "encoder")) || (key3 === "label")) || (key3 === "fallback"))){
const err32 = {instancePath:instancePath+"/video_processing",schemaPath:"#/components/schemas/VideoProcessing/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key3},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err32];
}
else {
vErrors.push(err32);
}
errors++;
break;
}
}
if(_errs64 === errors){
if(data17.backend !== undefined){
let data18 = data17.backend;
const _errs65 = errors;
if(typeof data18 !== "string"){
const err33 = {instancePath:instancePath+"/video_processing/backend",schemaPath:"#/components/schemas/VideoProcessing/properties/backend/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err33];
}
else {
vErrors.push(err33);
}
errors++;
}
if(!((((((data18 === "cpu") || (data18 === "nvenc")) || (data18 === "qsv")) || (data18 === "amf")) || (data18 === "videotoolbox")) || (data18 === "vaapi"))){
const err34 = {instancePath:instancePath+"/video_processing/backend",schemaPath:"#/components/schemas/VideoProcessing/properties/backend/enum",keyword:"enum",params:{allowedValues: schema43.properties.backend.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err34];
}
else {
vErrors.push(err34);
}
errors++;
}
var valid13 = _errs65 === errors;
}
else {
var valid13 = true;
}
if(valid13){
if(data17.encoder !== undefined){
const _errs67 = errors;
if(typeof data17.encoder !== "string"){
const err35 = {instancePath:instancePath+"/video_processing/encoder",schemaPath:"#/components/schemas/VideoProcessing/properties/encoder/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err35];
}
else {
vErrors.push(err35);
}
errors++;
}
var valid13 = _errs67 === errors;
}
else {
var valid13 = true;
}
if(valid13){
if(data17.label !== undefined){
const _errs69 = errors;
if(typeof data17.label !== "string"){
const err36 = {instancePath:instancePath+"/video_processing/label",schemaPath:"#/components/schemas/VideoProcessing/properties/label/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err36];
}
else {
vErrors.push(err36);
}
errors++;
}
var valid13 = _errs69 === errors;
}
else {
var valid13 = true;
}
if(valid13){
if(data17.fallback !== undefined){
const _errs71 = errors;
if(typeof data17.fallback !== "boolean"){
const err37 = {instancePath:instancePath+"/video_processing/fallback",schemaPath:"#/components/schemas/VideoProcessing/properties/fallback/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"};
if(vErrors === null){
vErrors = [err37];
}
else {
vErrors.push(err37);
}
errors++;
}
var valid13 = _errs71 === errors;
}
else {
var valid13 = true;
}
}
}
}
}
}
}
else {
const err38 = {instancePath:instancePath+"/video_processing",schemaPath:"#/components/schemas/VideoProcessing/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err38];
}
else {
vErrors.push(err38);
}
errors++;
}
}
var _valid5 = _errs61 === errors;
valid11 = valid11 || _valid5;
if(!valid11){
const _errs73 = errors;
if(data17 !== null){
const err39 = {instancePath:instancePath+"/video_processing",schemaPath:"#/properties/video_processing/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err39];
}
else {
vErrors.push(err39);
}
errors++;
}
var _valid5 = _errs73 === errors;
valid11 = valid11 || _valid5;
}
if(!valid11){
const err40 = {instancePath:instancePath+"/video_processing",schemaPath:"#/properties/video_processing/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err40];
}
else {
vErrors.push(err40);
}
errors++;
validate35.errors = vErrors;
return false;
}
else {
errors = _errs60;
if(vErrors !== null){
if(_errs60){
vErrors.length = _errs60;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs59 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
}
}
}
}
}
}
}
else {
validate35.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate35.errors = vErrors;
return errors === 0;
}

export const JobList = validate37;
const schema44 = {"properties":{"items":{"items":{"$ref":"#/components/schemas/Job"},"type":"array","title":"Items"}},"additionalProperties":false,"type":"object","required":["items"],"title":"JobList"};

function validate37(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((data.items === undefined) && (missing0 = "items")){
validate37.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(key0 === "items")){
validate37.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.items !== undefined){
let data0 = data.items;
const _errs2 = errors;
if(errors === _errs2){
if(Array.isArray(data0)){
var valid1 = true;
const len0 = data0.length;
for(let i0=0; i0<len0; i0++){
const _errs4 = errors;
if(!(validate35(data0[i0], {instancePath:instancePath+"/items/" + i0,parentData:data0,parentDataProperty:i0,rootData}))){
vErrors = vErrors === null ? validate35.errors : vErrors.concat(validate35.errors);
errors = vErrors.length;
}
var valid1 = _errs4 === errors;
if(!valid1){
break;
}
}
}
else {
validate37.errors = [{instancePath:instancePath+"/items",schemaPath:"#/properties/items/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
}
}
}
}
else {
validate37.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate37.errors = vErrors;
return errors === 0;
}

export const MediaEnvironment = validate39;
const schema45 = {"properties":{"available":{"type":"boolean","title":"Available"},"version":{"anyOf":[{"type":"string"},{"type":"null"}],"title":"Version"},"message":{"type":"string","title":"Message"},"video_acceleration":{"anyOf":[{"$ref":"#/components/schemas/VideoAcceleration"},{"type":"null"}]}},"additionalProperties":false,"type":"object","required":["available","message"],"title":"MediaEnvironment"};
const schema46 = {"properties":{"backend":{"type":"string","enum":["cpu","nvenc","qsv","amf","videotoolbox","vaapi"],"title":"Backend"},"encoder":{"type":"string","title":"Encoder"},"label":{"type":"string","title":"Label"},"fallback":{"type":"boolean","title":"Fallback","default":false},"checked_at":{"type":"string","title":"Checked At"},"cached":{"type":"boolean","title":"Cached","default":false},"cache_warning":{"anyOf":[{"type":"string"},{"type":"null"}],"title":"Cache Warning"}},"additionalProperties":false,"type":"object","required":["backend","encoder","label","checked_at"],"title":"VideoAcceleration"};

function validate39(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((data.available === undefined) && (missing0 = "available")) || ((data.message === undefined) && (missing0 = "message"))){
validate39.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((((key0 === "available") || (key0 === "version")) || (key0 === "message")) || (key0 === "video_acceleration"))){
validate39.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.available !== undefined){
const _errs2 = errors;
if(typeof data.available !== "boolean"){
validate39.errors = [{instancePath:instancePath+"/available",schemaPath:"#/properties/available/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.version !== undefined){
let data1 = data.version;
const _errs4 = errors;
const _errs5 = errors;
let valid1 = false;
const _errs6 = errors;
if(typeof data1 !== "string"){
const err0 = {instancePath:instancePath+"/version",schemaPath:"#/properties/version/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err0];
}
else {
vErrors.push(err0);
}
errors++;
}
var _valid0 = _errs6 === errors;
valid1 = valid1 || _valid0;
if(!valid1){
const _errs8 = errors;
if(data1 !== null){
const err1 = {instancePath:instancePath+"/version",schemaPath:"#/properties/version/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err1];
}
else {
vErrors.push(err1);
}
errors++;
}
var _valid0 = _errs8 === errors;
valid1 = valid1 || _valid0;
}
if(!valid1){
const err2 = {instancePath:instancePath+"/version",schemaPath:"#/properties/version/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err2];
}
else {
vErrors.push(err2);
}
errors++;
validate39.errors = vErrors;
return false;
}
else {
errors = _errs5;
if(vErrors !== null){
if(_errs5){
vErrors.length = _errs5;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.message !== undefined){
const _errs10 = errors;
if(typeof data.message !== "string"){
validate39.errors = [{instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs10 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.video_acceleration !== undefined){
let data3 = data.video_acceleration;
const _errs12 = errors;
const _errs13 = errors;
let valid2 = false;
const _errs14 = errors;
const _errs15 = errors;
if(errors === _errs15){
if(data3 && typeof data3 == "object" && !Array.isArray(data3)){
let missing1;
if(((((data3.backend === undefined) && (missing1 = "backend")) || ((data3.encoder === undefined) && (missing1 = "encoder"))) || ((data3.label === undefined) && (missing1 = "label"))) || ((data3.checked_at === undefined) && (missing1 = "checked_at"))){
const err3 = {instancePath:instancePath+"/video_acceleration",schemaPath:"#/components/schemas/VideoAcceleration/required",keyword:"required",params:{missingProperty: missing1},message:"must have required property '"+missing1+"'"};
if(vErrors === null){
vErrors = [err3];
}
else {
vErrors.push(err3);
}
errors++;
}
else {
const _errs17 = errors;
for(const key1 in data3){
if(!(((((((key1 === "backend") || (key1 === "encoder")) || (key1 === "label")) || (key1 === "fallback")) || (key1 === "checked_at")) || (key1 === "cached")) || (key1 === "cache_warning"))){
const err4 = {instancePath:instancePath+"/video_acceleration",schemaPath:"#/components/schemas/VideoAcceleration/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"};
if(vErrors === null){
vErrors = [err4];
}
else {
vErrors.push(err4);
}
errors++;
break;
}
}
if(_errs17 === errors){
if(data3.backend !== undefined){
let data4 = data3.backend;
const _errs18 = errors;
if(typeof data4 !== "string"){
const err5 = {instancePath:instancePath+"/video_acceleration/backend",schemaPath:"#/components/schemas/VideoAcceleration/properties/backend/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err5];
}
else {
vErrors.push(err5);
}
errors++;
}
if(!((((((data4 === "cpu") || (data4 === "nvenc")) || (data4 === "qsv")) || (data4 === "amf")) || (data4 === "videotoolbox")) || (data4 === "vaapi"))){
const err6 = {instancePath:instancePath+"/video_acceleration/backend",schemaPath:"#/components/schemas/VideoAcceleration/properties/backend/enum",keyword:"enum",params:{allowedValues: schema46.properties.backend.enum},message:"must be equal to one of the allowed values"};
if(vErrors === null){
vErrors = [err6];
}
else {
vErrors.push(err6);
}
errors++;
}
var valid4 = _errs18 === errors;
}
else {
var valid4 = true;
}
if(valid4){
if(data3.encoder !== undefined){
const _errs20 = errors;
if(typeof data3.encoder !== "string"){
const err7 = {instancePath:instancePath+"/video_acceleration/encoder",schemaPath:"#/components/schemas/VideoAcceleration/properties/encoder/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err7];
}
else {
vErrors.push(err7);
}
errors++;
}
var valid4 = _errs20 === errors;
}
else {
var valid4 = true;
}
if(valid4){
if(data3.label !== undefined){
const _errs22 = errors;
if(typeof data3.label !== "string"){
const err8 = {instancePath:instancePath+"/video_acceleration/label",schemaPath:"#/components/schemas/VideoAcceleration/properties/label/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err8];
}
else {
vErrors.push(err8);
}
errors++;
}
var valid4 = _errs22 === errors;
}
else {
var valid4 = true;
}
if(valid4){
if(data3.fallback !== undefined){
const _errs24 = errors;
if(typeof data3.fallback !== "boolean"){
const err9 = {instancePath:instancePath+"/video_acceleration/fallback",schemaPath:"#/components/schemas/VideoAcceleration/properties/fallback/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"};
if(vErrors === null){
vErrors = [err9];
}
else {
vErrors.push(err9);
}
errors++;
}
var valid4 = _errs24 === errors;
}
else {
var valid4 = true;
}
if(valid4){
if(data3.checked_at !== undefined){
const _errs26 = errors;
if(typeof data3.checked_at !== "string"){
const err10 = {instancePath:instancePath+"/video_acceleration/checked_at",schemaPath:"#/components/schemas/VideoAcceleration/properties/checked_at/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err10];
}
else {
vErrors.push(err10);
}
errors++;
}
var valid4 = _errs26 === errors;
}
else {
var valid4 = true;
}
if(valid4){
if(data3.cached !== undefined){
const _errs28 = errors;
if(typeof data3.cached !== "boolean"){
const err11 = {instancePath:instancePath+"/video_acceleration/cached",schemaPath:"#/components/schemas/VideoAcceleration/properties/cached/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"};
if(vErrors === null){
vErrors = [err11];
}
else {
vErrors.push(err11);
}
errors++;
}
var valid4 = _errs28 === errors;
}
else {
var valid4 = true;
}
if(valid4){
if(data3.cache_warning !== undefined){
let data10 = data3.cache_warning;
const _errs30 = errors;
const _errs31 = errors;
let valid5 = false;
const _errs32 = errors;
if(typeof data10 !== "string"){
const err12 = {instancePath:instancePath+"/video_acceleration/cache_warning",schemaPath:"#/components/schemas/VideoAcceleration/properties/cache_warning/anyOf/0/type",keyword:"type",params:{type: "string"},message:"must be string"};
if(vErrors === null){
vErrors = [err12];
}
else {
vErrors.push(err12);
}
errors++;
}
var _valid2 = _errs32 === errors;
valid5 = valid5 || _valid2;
if(!valid5){
const _errs34 = errors;
if(data10 !== null){
const err13 = {instancePath:instancePath+"/video_acceleration/cache_warning",schemaPath:"#/components/schemas/VideoAcceleration/properties/cache_warning/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err13];
}
else {
vErrors.push(err13);
}
errors++;
}
var _valid2 = _errs34 === errors;
valid5 = valid5 || _valid2;
}
if(!valid5){
const err14 = {instancePath:instancePath+"/video_acceleration/cache_warning",schemaPath:"#/components/schemas/VideoAcceleration/properties/cache_warning/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err14];
}
else {
vErrors.push(err14);
}
errors++;
}
else {
errors = _errs31;
if(vErrors !== null){
if(_errs31){
vErrors.length = _errs31;
}
else {
vErrors = null;
}
}
}
var valid4 = _errs30 === errors;
}
else {
var valid4 = true;
}
}
}
}
}
}
}
}
}
}
else {
const err15 = {instancePath:instancePath+"/video_acceleration",schemaPath:"#/components/schemas/VideoAcceleration/type",keyword:"type",params:{type: "object"},message:"must be object"};
if(vErrors === null){
vErrors = [err15];
}
else {
vErrors.push(err15);
}
errors++;
}
}
var _valid1 = _errs14 === errors;
valid2 = valid2 || _valid1;
if(!valid2){
const _errs36 = errors;
if(data3 !== null){
const err16 = {instancePath:instancePath+"/video_acceleration",schemaPath:"#/properties/video_acceleration/anyOf/1/type",keyword:"type",params:{type: "null"},message:"must be null"};
if(vErrors === null){
vErrors = [err16];
}
else {
vErrors.push(err16);
}
errors++;
}
var _valid1 = _errs36 === errors;
valid2 = valid2 || _valid1;
}
if(!valid2){
const err17 = {instancePath:instancePath+"/video_acceleration",schemaPath:"#/properties/video_acceleration/anyOf",keyword:"anyOf",params:{},message:"must match a schema in anyOf"};
if(vErrors === null){
vErrors = [err17];
}
else {
vErrors.push(err17);
}
errors++;
validate39.errors = vErrors;
return false;
}
else {
errors = _errs13;
if(vErrors !== null){
if(_errs13){
vErrors.length = _errs13;
}
else {
vErrors = null;
}
}
}
var valid0 = _errs12 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
else {
validate39.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate39.errors = vErrors;
return errors === 0;
}

export const SpeechEnvironment = validate40;
const schema47 = {"properties":{"whisper_available":{"type":"boolean","title":"Whisper Available"},"whisper_models":{"items":{"type":"string"},"type":"array","title":"Whisper Models"},"qwen_available":{"type":"boolean","title":"Qwen Available"},"edge_available":{"type":"boolean","title":"Edge Available"},"preferred_engine":{"type":"string","enum":["qwen","edge"],"title":"Preferred Engine"},"message":{"type":"string","title":"Message"},"whisper_url":{"type":"string","title":"Whisper Url","default":"https://github.com/openai/whisper"},"qwen_url":{"type":"string","title":"Qwen Url","default":"https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"},"runtime_url":{"type":"string","title":"Runtime Url","default":"https://github.com/QwenLM/Qwen3-TTS"}},"additionalProperties":false,"type":"object","required":["whisper_available","whisper_models","qwen_available","edge_available","preferred_engine","message"],"title":"SpeechEnvironment"};

function validate40(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((((((data.whisper_available === undefined) && (missing0 = "whisper_available")) || ((data.whisper_models === undefined) && (missing0 = "whisper_models"))) || ((data.qwen_available === undefined) && (missing0 = "qwen_available"))) || ((data.edge_available === undefined) && (missing0 = "edge_available"))) || ((data.preferred_engine === undefined) && (missing0 = "preferred_engine"))) || ((data.message === undefined) && (missing0 = "message"))){
validate40.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(func2.call(schema47.properties, key0))){
validate40.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.whisper_available !== undefined){
const _errs2 = errors;
if(typeof data.whisper_available !== "boolean"){
validate40.errors = [{instancePath:instancePath+"/whisper_available",schemaPath:"#/properties/whisper_available/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.whisper_models !== undefined){
let data1 = data.whisper_models;
const _errs4 = errors;
if(errors === _errs4){
if(Array.isArray(data1)){
var valid1 = true;
const len0 = data1.length;
for(let i0=0; i0<len0; i0++){
const _errs6 = errors;
if(typeof data1[i0] !== "string"){
validate40.errors = [{instancePath:instancePath+"/whisper_models/" + i0,schemaPath:"#/properties/whisper_models/items/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid1 = _errs6 === errors;
if(!valid1){
break;
}
}
}
else {
validate40.errors = [{instancePath:instancePath+"/whisper_models",schemaPath:"#/properties/whisper_models/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.qwen_available !== undefined){
const _errs8 = errors;
if(typeof data.qwen_available !== "boolean"){
validate40.errors = [{instancePath:instancePath+"/qwen_available",schemaPath:"#/properties/qwen_available/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.edge_available !== undefined){
const _errs10 = errors;
if(typeof data.edge_available !== "boolean"){
validate40.errors = [{instancePath:instancePath+"/edge_available",schemaPath:"#/properties/edge_available/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs10 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.preferred_engine !== undefined){
let data5 = data.preferred_engine;
const _errs12 = errors;
if(typeof data5 !== "string"){
validate40.errors = [{instancePath:instancePath+"/preferred_engine",schemaPath:"#/properties/preferred_engine/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!((data5 === "qwen") || (data5 === "edge"))){
validate40.errors = [{instancePath:instancePath+"/preferred_engine",schemaPath:"#/properties/preferred_engine/enum",keyword:"enum",params:{allowedValues: schema47.properties.preferred_engine.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid0 = _errs12 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.message !== undefined){
const _errs14 = errors;
if(typeof data.message !== "string"){
validate40.errors = [{instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs14 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.whisper_url !== undefined){
const _errs16 = errors;
if(typeof data.whisper_url !== "string"){
validate40.errors = [{instancePath:instancePath+"/whisper_url",schemaPath:"#/properties/whisper_url/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs16 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.qwen_url !== undefined){
const _errs18 = errors;
if(typeof data.qwen_url !== "string"){
validate40.errors = [{instancePath:instancePath+"/qwen_url",schemaPath:"#/properties/qwen_url/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs18 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.runtime_url !== undefined){
const _errs20 = errors;
if(typeof data.runtime_url !== "string"){
validate40.errors = [{instancePath:instancePath+"/runtime_url",schemaPath:"#/properties/runtime_url/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs20 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
}
}
}
}
}
else {
validate40.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate40.errors = vErrors;
return errors === 0;
}

export const StudioEnvironment = validate41;
const schema48 = {"properties":{"available":{"type":"boolean","title":"Available"},"engine":{"type":"string","title":"Engine"},"message":{"type":"string","title":"Message"},"models":{"items":{"$ref":"#/components/schemas/StudioModel"},"type":"array","title":"Models"}},"additionalProperties":false,"type":"object","required":["available","engine","message","models"],"title":"StudioEnvironment"};
const schema49 = {"properties":{"id":{"type":"string","enum":["kokoro-82m-q8","voxcpm2-q8","index-2.5-q8","cosyvoice3-0.5b-q8","stable-audio-3-small-sfx-q8","stable-audio-3-medium-q8","ace-step-1.5-turbo-q8"],"title":"Id"},"label":{"type":"string","title":"Label"},"size":{"type":"string","title":"Size"},"installed":{"type":"boolean","title":"Installed"}},"additionalProperties":false,"type":"object","required":["id","label","size","installed"],"title":"StudioModel"};

function validate41(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((((data.available === undefined) && (missing0 = "available")) || ((data.engine === undefined) && (missing0 = "engine"))) || ((data.message === undefined) && (missing0 = "message"))) || ((data.models === undefined) && (missing0 = "models"))){
validate41.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((((key0 === "available") || (key0 === "engine")) || (key0 === "message")) || (key0 === "models"))){
validate41.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.available !== undefined){
const _errs2 = errors;
if(typeof data.available !== "boolean"){
validate41.errors = [{instancePath:instancePath+"/available",schemaPath:"#/properties/available/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.engine !== undefined){
const _errs4 = errors;
if(typeof data.engine !== "string"){
validate41.errors = [{instancePath:instancePath+"/engine",schemaPath:"#/properties/engine/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.message !== undefined){
const _errs6 = errors;
if(typeof data.message !== "string"){
validate41.errors = [{instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.models !== undefined){
let data3 = data.models;
const _errs8 = errors;
if(errors === _errs8){
if(Array.isArray(data3)){
var valid1 = true;
const len0 = data3.length;
for(let i0=0; i0<len0; i0++){
let data4 = data3[i0];
const _errs10 = errors;
const _errs11 = errors;
if(errors === _errs11){
if(data4 && typeof data4 == "object" && !Array.isArray(data4)){
let missing1;
if(((((data4.id === undefined) && (missing1 = "id")) || ((data4.label === undefined) && (missing1 = "label"))) || ((data4.size === undefined) && (missing1 = "size"))) || ((data4.installed === undefined) && (missing1 = "installed"))){
validate41.errors = [{instancePath:instancePath+"/models/" + i0,schemaPath:"#/components/schemas/StudioModel/required",keyword:"required",params:{missingProperty: missing1},message:"must have required property '"+missing1+"'"}];
return false;
}
else {
const _errs13 = errors;
for(const key1 in data4){
if(!((((key1 === "id") || (key1 === "label")) || (key1 === "size")) || (key1 === "installed"))){
validate41.errors = [{instancePath:instancePath+"/models/" + i0,schemaPath:"#/components/schemas/StudioModel/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key1},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs13 === errors){
if(data4.id !== undefined){
let data5 = data4.id;
const _errs14 = errors;
if(typeof data5 !== "string"){
validate41.errors = [{instancePath:instancePath+"/models/" + i0+"/id",schemaPath:"#/components/schemas/StudioModel/properties/id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!(((((((data5 === "kokoro-82m-q8") || (data5 === "voxcpm2-q8")) || (data5 === "index-2.5-q8")) || (data5 === "cosyvoice3-0.5b-q8")) || (data5 === "stable-audio-3-small-sfx-q8")) || (data5 === "stable-audio-3-medium-q8")) || (data5 === "ace-step-1.5-turbo-q8"))){
validate41.errors = [{instancePath:instancePath+"/models/" + i0+"/id",schemaPath:"#/components/schemas/StudioModel/properties/id/enum",keyword:"enum",params:{allowedValues: schema49.properties.id.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid3 = _errs14 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data4.label !== undefined){
const _errs16 = errors;
if(typeof data4.label !== "string"){
validate41.errors = [{instancePath:instancePath+"/models/" + i0+"/label",schemaPath:"#/components/schemas/StudioModel/properties/label/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid3 = _errs16 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data4.size !== undefined){
const _errs18 = errors;
if(typeof data4.size !== "string"){
validate41.errors = [{instancePath:instancePath+"/models/" + i0+"/size",schemaPath:"#/components/schemas/StudioModel/properties/size/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid3 = _errs18 === errors;
}
else {
var valid3 = true;
}
if(valid3){
if(data4.installed !== undefined){
const _errs20 = errors;
if(typeof data4.installed !== "boolean"){
validate41.errors = [{instancePath:instancePath+"/models/" + i0+"/installed",schemaPath:"#/components/schemas/StudioModel/properties/installed/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid3 = _errs20 === errors;
}
else {
var valid3 = true;
}
}
}
}
}
}
}
else {
validate41.errors = [{instancePath:instancePath+"/models/" + i0,schemaPath:"#/components/schemas/StudioModel/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
var valid1 = _errs10 === errors;
if(!valid1){
break;
}
}
}
else {
validate41.errors = [{instancePath:instancePath+"/models",schemaPath:"#/properties/models/type",keyword:"type",params:{type: "array"},message:"must be array"}];
return false;
}
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
else {
validate41.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate41.errors = vErrors;
return errors === 0;
}

export const CutoutEnvironment = validate42;
const schema50 = {"properties":{"supported":{"type":"boolean","title":"Supported"},"installed":{"type":"boolean","title":"Installed"},"download_bytes":{"type":"integer","minimum":0,"title":"Download Bytes"},"message":{"type":"string","title":"Message"}},"additionalProperties":false,"type":"object","required":["supported","installed","download_bytes","message"],"title":"CutoutEnvironment"};

function validate42(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((((data.supported === undefined) && (missing0 = "supported")) || ((data.installed === undefined) && (missing0 = "installed"))) || ((data.download_bytes === undefined) && (missing0 = "download_bytes"))) || ((data.message === undefined) && (missing0 = "message"))){
validate42.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((((key0 === "supported") || (key0 === "installed")) || (key0 === "download_bytes")) || (key0 === "message"))){
validate42.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.supported !== undefined){
const _errs2 = errors;
if(typeof data.supported !== "boolean"){
validate42.errors = [{instancePath:instancePath+"/supported",schemaPath:"#/properties/supported/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.installed !== undefined){
const _errs4 = errors;
if(typeof data.installed !== "boolean"){
validate42.errors = [{instancePath:instancePath+"/installed",schemaPath:"#/properties/installed/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.download_bytes !== undefined){
let data2 = data.download_bytes;
const _errs6 = errors;
if(!((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2)))){
validate42.errors = [{instancePath:instancePath+"/download_bytes",schemaPath:"#/properties/download_bytes/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
if(errors === _errs6){
if(typeof data2 == "number"){
if(data2 < 0 || isNaN(data2)){
validate42.errors = [{instancePath:instancePath+"/download_bytes",schemaPath:"#/properties/download_bytes/minimum",keyword:"minimum",params:{comparison: ">=", limit: 0},message:"must be >= 0"}];
return false;
}
}
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.message !== undefined){
const _errs8 = errors;
if(typeof data.message !== "string"){
validate42.errors = [{instancePath:instancePath+"/message",schemaPath:"#/properties/message/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
else {
validate42.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate42.errors = vErrors;
return errors === 0;
}

export const LanFile = validate43;
const schema51 = {"properties":{"file_id":{"type":"string","title":"File Id"},"name":{"type":"string","title":"Name"},"size":{"type":"integer","title":"Size"},"shared_with_ai":{"type":"boolean","title":"Shared With Ai"}},"additionalProperties":false,"type":"object","required":["file_id","name","size","shared_with_ai"],"title":"LanFile"};

function validate43(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if(((((data.file_id === undefined) && (missing0 = "file_id")) || ((data.name === undefined) && (missing0 = "name"))) || ((data.size === undefined) && (missing0 = "size"))) || ((data.shared_with_ai === undefined) && (missing0 = "shared_with_ai"))){
validate43.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!((((key0 === "file_id") || (key0 === "name")) || (key0 === "size")) || (key0 === "shared_with_ai"))){
validate43.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.file_id !== undefined){
const _errs2 = errors;
if(typeof data.file_id !== "string"){
validate43.errors = [{instancePath:instancePath+"/file_id",schemaPath:"#/properties/file_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.name !== undefined){
const _errs4 = errors;
if(typeof data.name !== "string"){
validate43.errors = [{instancePath:instancePath+"/name",schemaPath:"#/properties/name/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.size !== undefined){
let data2 = data.size;
const _errs6 = errors;
if(!((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2)))){
validate43.errors = [{instancePath:instancePath+"/size",schemaPath:"#/properties/size/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.shared_with_ai !== undefined){
const _errs8 = errors;
if(typeof data.shared_with_ai !== "boolean"){
validate43.errors = [{instancePath:instancePath+"/shared_with_ai",schemaPath:"#/properties/shared_with_ai/type",keyword:"type",params:{type: "boolean"},message:"must be boolean"}];
return false;
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
else {
validate43.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate43.errors = vErrors;
return errors === 0;
}

export const LanTransfer = validate44;
const schema52 = {"properties":{"transfer_id":{"type":"string","title":"Transfer Id"},"name":{"type":"string","title":"Name"},"size":{"type":"integer","title":"Size"},"download_url":{"type":"string","title":"Download Url"},"peer_ip":{"type":"string","title":"Peer Ip"},"expires_at":{"type":"string","format":"date-time","title":"Expires At"},"status":{"type":"string","enum":["active","stopped","expired"],"title":"Status"},"bytes_sent":{"type":"integer","title":"Bytes Sent"},"active_downloads":{"type":"integer","title":"Active Downloads"}},"additionalProperties":false,"type":"object","required":["transfer_id","name","size","download_url","peer_ip","expires_at","status","bytes_sent","active_downloads"],"title":"LanTransfer"};

function validate44(data, {instancePath="", parentData, parentDataProperty, rootData=data}={}){
let vErrors = null;
let errors = 0;
if(errors === 0){
if(data && typeof data == "object" && !Array.isArray(data)){
let missing0;
if((((((((((data.transfer_id === undefined) && (missing0 = "transfer_id")) || ((data.name === undefined) && (missing0 = "name"))) || ((data.size === undefined) && (missing0 = "size"))) || ((data.download_url === undefined) && (missing0 = "download_url"))) || ((data.peer_ip === undefined) && (missing0 = "peer_ip"))) || ((data.expires_at === undefined) && (missing0 = "expires_at"))) || ((data.status === undefined) && (missing0 = "status"))) || ((data.bytes_sent === undefined) && (missing0 = "bytes_sent"))) || ((data.active_downloads === undefined) && (missing0 = "active_downloads"))){
validate44.errors = [{instancePath,schemaPath:"#/required",keyword:"required",params:{missingProperty: missing0},message:"must have required property '"+missing0+"'"}];
return false;
}
else {
const _errs1 = errors;
for(const key0 in data){
if(!(func2.call(schema52.properties, key0))){
validate44.errors = [{instancePath,schemaPath:"#/additionalProperties",keyword:"additionalProperties",params:{additionalProperty: key0},message:"must NOT have additional properties"}];
return false;
break;
}
}
if(_errs1 === errors){
if(data.transfer_id !== undefined){
const _errs2 = errors;
if(typeof data.transfer_id !== "string"){
validate44.errors = [{instancePath:instancePath+"/transfer_id",schemaPath:"#/properties/transfer_id/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs2 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.name !== undefined){
const _errs4 = errors;
if(typeof data.name !== "string"){
validate44.errors = [{instancePath:instancePath+"/name",schemaPath:"#/properties/name/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs4 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.size !== undefined){
let data2 = data.size;
const _errs6 = errors;
if(!((typeof data2 == "number") && (!(data2 % 1) && !isNaN(data2)))){
validate44.errors = [{instancePath:instancePath+"/size",schemaPath:"#/properties/size/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs6 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.download_url !== undefined){
const _errs8 = errors;
if(typeof data.download_url !== "string"){
validate44.errors = [{instancePath:instancePath+"/download_url",schemaPath:"#/properties/download_url/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs8 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.peer_ip !== undefined){
const _errs10 = errors;
if(typeof data.peer_ip !== "string"){
validate44.errors = [{instancePath:instancePath+"/peer_ip",schemaPath:"#/properties/peer_ip/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
var valid0 = _errs10 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.expires_at !== undefined){
const _errs12 = errors;
if(errors === _errs12){
if(errors === _errs12){
if(!(typeof data.expires_at === "string")){
validate44.errors = [{instancePath:instancePath+"/expires_at",schemaPath:"#/properties/expires_at/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
}
}
var valid0 = _errs12 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.status !== undefined){
let data6 = data.status;
const _errs14 = errors;
if(typeof data6 !== "string"){
validate44.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/type",keyword:"type",params:{type: "string"},message:"must be string"}];
return false;
}
if(!(((data6 === "active") || (data6 === "stopped")) || (data6 === "expired"))){
validate44.errors = [{instancePath:instancePath+"/status",schemaPath:"#/properties/status/enum",keyword:"enum",params:{allowedValues: schema52.properties.status.enum},message:"must be equal to one of the allowed values"}];
return false;
}
var valid0 = _errs14 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.bytes_sent !== undefined){
let data7 = data.bytes_sent;
const _errs16 = errors;
if(!((typeof data7 == "number") && (!(data7 % 1) && !isNaN(data7)))){
validate44.errors = [{instancePath:instancePath+"/bytes_sent",schemaPath:"#/properties/bytes_sent/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs16 === errors;
}
else {
var valid0 = true;
}
if(valid0){
if(data.active_downloads !== undefined){
let data8 = data.active_downloads;
const _errs18 = errors;
if(!((typeof data8 == "number") && (!(data8 % 1) && !isNaN(data8)))){
validate44.errors = [{instancePath:instancePath+"/active_downloads",schemaPath:"#/properties/active_downloads/type",keyword:"type",params:{type: "integer"},message:"must be integer"}];
return false;
}
var valid0 = _errs18 === errors;
}
else {
var valid0 = true;
}
}
}
}
}
}
}
}
}
}
}
}
else {
validate44.errors = [{instancePath,schemaPath:"#/type",keyword:"type",params:{type: "object"},message:"must be object"}];
return false;
}
}
validate44.errors = vErrors;
return errors === 0;
}

