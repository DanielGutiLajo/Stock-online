#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""Normaliza un JSON de sinónimos (Array<Array[str>>): pasa a minúsculas, quita diacríticos
(conservando ñ), elimina paréntesis, recorta y colapsa espacios; deduplica por grupo,
puede ordenar alfabéticamente y escribe salida compacta (una línea por grupo)."""

import argparse, json, re, sys, unicodedata
from typing import List

PAREN_CONTENT_RE = re.compile(r"\s*\([^)]*\)\s*")

def normaliza_palabra(
    s: str,
    minusculas: bool = True,
    quitar_diacriticos: bool = True,
    colapsar_espacios: bool = True,
    recortar: bool = True,
    quitar_parentesis: bool = False,
    conservar_enye: bool = True,
) -> str:
    out = str(s or "")
    if quitar_parentesis:
        out = PAREN_CONTENT_RE.sub(" ", out)
    if recortar:
        out = out.strip()
    if colapsar_espacios:
        out = re.sub(r"\s+", " ", out)
    if quitar_diacriticos:
        if conservar_enye:
            out = out.replace("ñ", "\u0000").replace("Ñ", "\u0001")
        out = unicodedata.normalize("NFD", out)
        out = "".join(ch for ch in out if unicodedata.category(ch) != "Mn")
        out = unicodedata.normalize("NFC", out)
        if conservar_enye:
            out = out.replace("\u0000", "ñ").replace("\u0001", "Ñ")
    return out.lower() if minusculas else out

def normaliza_grupo(grupo: List[str], **opts) -> List[str]:
    # Preserva orden y elimina duplicados/empties
    return [w for w in dict.fromkeys(filter(None, (normaliza_palabra(w, **opts) for w in grupo)))]

def cargar_entrada(path: str):
    data = sys.stdin.read() if path == "-" else open(path, "r", encoding="utf-8").read()
    if data.startswith("\ufeff"): data = data[1:]
    try:
        return json.loads(data)
    except json.JSONDecodeError as e:
        sys.stderr.write(f"[Error] El archivo no es JSON válido: {e}\n"); sys.exit(1)

def escribir_compacto_por_grupo(data, path: str):
    dump = lambda g: json.dumps(g, ensure_ascii=False, separators=(',', ':'))
    indent = "  "
    lines = ["["] + [f"{indent}{dump(g)}{',' if i < len(data)-1 else ''}" for i, g in enumerate(data)] + ["]"]
    out = "\n".join(lines) + "\n"
    (sys.stdout.write(out) if path == "-" else open(path, "w", encoding="utf-8").write(out))

def main():
    ap = argparse.ArgumentParser(
        description="Normaliza un JSON de sub-arrays y permite formatear cada grupo en una sola línea."
    )
    ap.add_argument("-i", "--input", required=True, help="Ruta de entrada JSON (usa '-' para stdin).")
    ap.add_argument("-o", "--output", required=True, help="Ruta de salida (usa '-' para stdout).")
    # Opciones de normalización
    # Siempre: minusculas, quitar diacríticos y conservar ñ
    # Siempre: quitar paréntesis
    ap.add_argument("--ordenar-grupo", action="store_true", help="Ordena alfabéticamente cada grupo tras normalizar.")
    # Opciones de salida
    # Siempre: salida compacta por grupo (una línea por grupo)
    args = ap.parse_args()

    data = cargar_entrada(args.input)
    if not isinstance(data, list) or any(not isinstance(g, list) for g in data):
        sys.stderr.write("[Error] Se esperaba Array<Array<string>>.\n")
        sys.exit(1)

    # Ajustes fijos: aplicar siempre minúsculas, quitar diacríticos conservando ñ/Ñ, quitar paréntesis
    opts = dict(
        minusculas=True,
        quitar_diacriticos=True,
        colapsar_espacios=True,
        recortar=True,
        quitar_parentesis=True,
        conservar_enye=True,
    )

    # Normaliza (preserva orden; opcionalmente ordena cada grupo)
    resultado = [
        (sorted(ng) if args.ordenar_grupo else ng)
        for ng in (normaliza_grupo(grupo, **opts) for grupo in data)
        if ng
    ]

    # Salida: siempre compacta por grupo (una línea por grupo)
    escribir_compacto_por_grupo(resultado, args.output)

if __name__ == "__main__":
    main()
