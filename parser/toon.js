(function () {
  function isObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function formatValueForToon(val) {
    if (val === null) return 'null';
    if (typeof val === 'boolean') return val ? 'true' : 'false';
    if (typeof val === 'number') return String(val);
    // strings: print raw (no quotes)
    return String(val);
  }

  function jsonToToon(jsonString) {
    let root;
    try {
      root = JSON.parse(jsonString);
    } catch (e) {
      throw new Error('Invalid JSON input: ' + e.message);
    }

    function printObject(obj, indent = 0) {
      const pad = '  '.repeat(indent);
      let out = '';

      for (const key of Object.keys(obj)) {
        const value = obj[key];

        if (isObject(value)) {
          out += `${pad}${key}:\n`;
          out += printObject(value, indent + 1);
        } else if (Array.isArray(value)) {
          // empty array -> simple array with length 0
          if (value.length === 0) {
            out += `${pad}${key}[0]:\n`;
            continue;
          }

          const first = value[0];

          if (!isObject(first) && !Array.isArray(first)) {
            const row = value.map(formatValueForToon).join(',');
            out += `${pad}${key}[${value.length}]: ${row}\n`;
          } else if (isObject(first)) {
            const fields = Object.keys(first).join(',');
            out += `${pad}${key}[${value.length}]{${fields}}:\n`;
            for (const item of value) {
              const cells = Object.keys(first).map(f => {
                const v = item[f];
                if (isObject(v)) {
                  const innerPairs = Object.keys(v).map(k => `${k}:${formatValueForToon(v[k])}`);
                  return `{${innerPairs.join(',')}}`;
                } else if (Array.isArray(v)) {
                  return v.map(formatValueForToon).join(';');
                } else {
                  return formatValueForToon(v);
                }
              });
              out += `${pad}  ${cells.join(',')}\n`;
            }
          } else {
            out += `${pad}${key}[${value.length}]: ${JSON.stringify(value)}\n`;
          }
        } else {
          out += `${pad}${key}: ${formatValueForToon(value)}\n`;
        }
      }

      return out;
    }

    if (!isObject(root)) {
      throw new Error('Top-level JSON must be an object.');
    }

    return printObject(root, 0).trimEnd();
  }
  function parsePrimitiveToken(tok) {
    if (tok === 'null') return null;
    if (tok === 'true') return true;
    if (tok === 'false') return false;
    // number?
    if (/^-?\d+(\.\d+)?$/.test(tok)) {
      return Number(tok);
    }
    if (/^\{.*\}$/.test(tok)) {
      const inner = tok.slice(1, -1).trim();
      if (inner === '') return {};
      const pairs = inner.split(',').map(p => p.trim());
      const out = {};
      for (const pair of pairs) {
        const idx = pair.indexOf(':');
        if (idx === -1) {
          out[pair] = pair;
        } else {
          const k = pair.slice(0, idx).trim();
          const v = pair.slice(idx + 1).trim();
          out[k] = parsePrimitiveToken(v);
        }
      }
      return out;
    }
    if (tok.includes(';')) {
      return tok.split(';').map(s => parsePrimitiveToken(s));
    }
    return tok;
  }
  function toonToJson(toonText) {
    const lines = toonText.split(/\r?\n/);

    const result = {};
    let i = 0;

    function peek() {
      return i < lines.length ? lines[i] : null;
    }
    function next() {
      return i < lines.length ? lines[i++] : null;
    }

    while (i < lines.length) {
      let raw = next();
      if (raw === null) break;
      if (raw.trim() === '') continue;

      const line = raw.trim();

      const objMatch = line.match(/^([^:\[\]\{\}]+):$/);
      if (objMatch) {
        const key = objMatch[1].trim();
        const obj = {};
        while (peek() !== null && peek().trim() !== '') {
          const nextLine = peek();
          if (/^[^\s]/.test(nextLine)) break; 
          const childRaw = next();
          const child = childRaw.trim();
          if (child === '') continue;
          const kv = child.split(':');
          const childKey = kv.shift().trim();
          const childVal = kv.join(':').trim();
          obj[childKey] = parsePrimitiveToken(childVal);
        }
        result[key] = obj;
        continue;
      }

      const simpleArrMatch = line.match(/^([^:\[\]\{\}]+)\[(\d+)\]:\s*(.*)$/);
      if (simpleArrMatch) {
        const key = simpleArrMatch[1].trim();
        const rawValues = simpleArrMatch[3].trim();
        if (rawValues === '') {
          result[key] = [];
        } else {
          const parts = rawValues.split(',').map(s => s.trim()).filter(s => s !== '');
          result[key] = parts.map(parsePrimitiveToken);
        }
        continue;
      }

      const objArrMatch = line.match(/^([^:\[\]\{\}]+)\[(\d+)\]\{([^\}]*)\}\:$/);
      if (objArrMatch) {
        const key = objArrMatch[1].trim();
        const fieldsStr = objArrMatch[3].trim();
        const fields = fieldsStr === '' ? [] : fieldsStr.split(',').map(s => s.trim());
        result[key] = [];

        while (peek() !== null) {
          const look = peek();
          if (look.trim() === '') { next(); continue; }
          if (/^[^\s]/.test(look)) break; 
          const rowRaw = next().trim();
          if (rowRaw === '') continue;
          const cells = rowRaw.split(',').map(s => s.trim());
          const obj = {};
          for (let j = 0; j < fields.length; j++) {
            const field = fields[j];
            const cell = j < cells.length ? cells[j] : '';
            obj[field] = parsePrimitiveToken(cell);
          }
          result[key].push(obj);
        }

        continue;
      }

      const topPrimMatch = line.match(/^([^:]+):\s*(.*)$/);
      if (topPrimMatch) {
        const k = topPrimMatch[1].trim();
        const v = topPrimMatch[2].trim();
        result[k] = parsePrimitiveToken(v);
        continue;
      }

    }

    return result;
  }

  if (typeof window !== 'undefined') {
    window.jsonToToon = jsonToToon;
    window.toonToJson = toonToJson;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { jsonToToon, toonToJson };
  }
})();
