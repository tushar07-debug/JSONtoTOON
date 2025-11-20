function toonToJson(toonText) {
    try {
        let js = toonText;

        js = js.replace(/(\w+)\s*:/g, '"$1":');
        js = js.replace(/'/g, '"');

        return JSON.stringify(JSON.parse(js), null, 2);
    } catch (err) {
        return "Invalid TOON format!";
    }
}
