export const parseBeanInfo = (text: string) => {
  // Normalize colons
  const content = text.replace(/：/g, ':');

  const extract = (regex: RegExp) => {
    const match = content.match(regex);
    return match ? match[1].trim() : '';
  };

  // Extract date and convert to YYYY-MM-DD format
  const dateMatch = content.match(/(?:日期|烘焙日期|Date):\s*(\d{4}[-./]\d{1,2}[-./]\d{1,2})/);
  let roastDate = '';
  if (dateMatch) {
    const dateStr = dateMatch[1].replace(/[./]/g, '-');
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      // Ensure YYYY-MM-DD format
      const year = parts[0];
      const month = parts[1].padStart(2, '0');
      const day = parts[2].padStart(2, '0');
      roastDate = `${year}-${month}-${day}`;
    }
  }

  return {
    name: extract(/(?:名称|Name):\s*(.+)/i),
    roaster: extract(/(?:品牌|烘焙商|Roaster|Brand):\s*(.+)/i),
    origin: extract(/(?:产地|Origin):\s*(.+)/i),
    process: extract(/(?:处理法|Process):\s*(.+)/i),
    roast_level: extract(/(?:烘焙度|Roast):\s*(.+)/i),
    roast_date: roastDate,
    flavor_tags: extract(/(?:风味|Flavor):\s*(.+)/),
    notes: extract(/(?:笔记|刻度|Note):\s*(.+)/),
  };
};

