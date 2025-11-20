function jsonToToon(json) {
    try {
        const obj = JSON.parse(json);

        function convert(obj, indent = 0) {
            const space = " ".repeat(indent);
            let result = "";

            if (Array.isArray(obj)) {
                result += "[\n";
                obj.forEach((item, i) => {
                    result += convert(item, indent + 2);
                    if (i < obj.length - 1) result += ",\n";
                });
                result += "\n" + space + "]";
            } 
            else if (typeof obj === "object" && obj !== null) {
                result += "{\n";
                const entries = Object.entries(obj);
                entries.forEach(([key, value], i) => {
                    result += space + "  " + key + ": " + convert(value, indent + 2);
                    if (i < entries.length - 1) result += ",\n";
                });
                result += "\n" + space + "}";
            } 
            else {
                result += JSON.stringify(obj);
            }

            return result;
        }

        return convert(obj);
    } catch (err) {
        return "Invalid JSON format!";
    }
}
