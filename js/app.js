// /app.js — v2025-10-24 (detalle tipo impresión en modal)


/* ================== CONFIG ================== */
const API_URL = localStorage.getItem('OC_API_URL') || '';
const SHEET_URL = localStorage.getItem('OC_SHEET_URL') || '';


/* ================== DOM ================== */
const $ = (q,ctx=document) => ctx.querySelector(q);
const $$ = (q,ctx=document) => Array.from(ctx.querySelectorAll(q));
const S = (v) => (v ?? '').toString().trim();


const elSel = $('#selCampo');
const elQ = $('#txtQ');
const elExact= $('#chkExacto');
const elTbl = $('#tbl tbody');
const elLblR = $('#lblResultados');
const elFilt = $('#txtFiltroTabla');
const elOv = $('#overlay');
const elKv = $('#kv');
const elTit = $('#modalTitle');
const elBtnC = $('#btnCerrar');
const elBtnP = $('#btnImprimir');
const elLink = $('#linkHoja');


if (SHEET_URL) elLink.href = SHEET_URL;


/* ================== STATE ================== */
let ALL_ROWS = []; // todas las filas cargadas (del endpoint o cache)
let VIEW = []; // filas visibles según búsqueda


/* ================== LOAD ================== */
window.addEventListener('DOMContentLoaded', async () => {
await cargarDatos();
bindUI();
});


async function cargarDatos(){
// 1) intenta leer cache
const cache = localStorage.getItem('OC_CACHE_ROWS');
if (cache){
try{ ALL_ROWS = JSON.parse(cache) || []; }catch(_){}
}


// 2) render inicial
pintarTabla(ALL_ROWS);


// 3) intenta API (si configuraste API_URL)
if (!API_URL){ return; }
try {
// Endpoint sugerido: GET `${API_URL}?action=list` => [{col:val,...},...]
const res = await fetch(`${API_URL}?action=list`, { cache:'no-store' });
if (!res.ok) throw new Error('HTTP ' + res.status);
const data = await res.json();
if (Array.isArray(data)){
ALL_ROWS = data;
localStorage.setItem('OC_CACHE_ROWS', JSON.stringify(ALL_ROWS));
pintarTabla(ALL_ROWS);
}