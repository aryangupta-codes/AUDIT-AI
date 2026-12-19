    const STANDARD_FIELDS = [
      { key: 'total_assets', label: 'Total Assets', patterns: [/total\s*assets?/i] },
      { key: 'total_liabilities', label: 'Total Liabilities', patterns: [/total\s*liabilities/i] },
      { key: 'equity', label: 'Equity / Net Worth', patterns: [/shareholders?['’]?\s*equity|total\s*equity|net\s*worth|^equity$/i] },
      { key: 'current_assets', label: 'Current Assets', patterns: [/current\s*assets?/i] },
      { key: 'current_liabilities', label: 'Current Liabilities', patterns: [/current\s*liabilities/i] },
      { key: 'inventory', label: 'Inventory', patterns: [/inventories|inventory|closing\s*stock/i] },
      { key: 'cash', label: 'Cash & Equivalents', patterns: [/cash\s*(?:&|and)\s*(?:cash\s*)?equivalents?|^cash$/i] },
      { key: 'revenue', label: 'Revenue / Sales', patterns: [/total\s*revenue|revenue\s*from\s*operations|total\s*sales|^revenue$/i] },
      { key: 'cogs', label: 'COGS', patterns: [/cost\s*of\s*goods\s*sold|^cogs$/i] },
      { key: 'operating_expenses', label: 'Operating Expenses', patterns: [/operating\s*expenses?|total\s*expenses?|^expenses?$/i] },
      { key: 'pat', label: 'Profit After Tax (PAT)', patterns: [/profit\s*after\s*tax|\bpat\b|net\s*profit/i] },
      { key: 'gstin', label: 'GSTIN', isText: true, patterns: [/gstin/i] }
    ];

