"""Keep Blender's machine-specific render metadata out of game assets."""
from pathlib import Path
import struct


def clean_portrait(data):
    """Copy PNG chunks verbatim except Blender's text, timestamps and EXIF."""
    if data[:8] != b'\x89PNG\r\n\x1a\n':
        raise ValueError('Expected a PNG portrait')
    pos = 8
    out = bytearray(data[:pos])
    while pos + 12 <= len(data):
        size, kind = struct.unpack_from('>I4s', data, pos)
        end = pos + size + 12
        if end > len(data):
            break
        if kind not in (b'tEXt', b'zTXt', b'iTXt', b'eXIf', b'tIME'):
            out.extend(data[pos:end])
        if kind == b'IEND':
            return bytes(out)
        pos = end
    raise ValueError('Incomplete PNG portrait')


def strip_metadata(path):
    raw = path.read_bytes()
    cleaned = clean_portrait(raw)
    if raw != cleaned:
        path.write_bytes(cleaned)


if __name__ == '__main__':
    for portrait in Path(__file__).parent.joinpath('assets').glob('op[0-5].png'):
        strip_metadata(portrait)
