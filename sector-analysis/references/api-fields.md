# 东方财富 API 字段速查

## 数据源策略

| API | 覆盖 | 用途 | 限制 |
|-----|------|------|------|
| push2 clist | 全行业所有成分股 | 市值/PE/PB/PS/ROE/营收YoY | 无前瞻估值 |
| datacenter 同行对比 | 仅申万三级行业6-8家 | CAGR/前瞻PE/PEG | 覆盖窄 |
| datacenter 杜邦 | 不可用 | — | API返回null |

**主力 = push2 clist，补充 = datacenter 同行对比**

---

## push2 clist 字段

| 字段 | 含义 | 单位 | 备注 |
|------|------|------|------|
| f2 | 最新价 | 元 | |
| f3 | 涨跌幅 | % | |
| f4 | 涨跌额 | 元 | |
| f5 | 换手率 | % | |
| f6 | 成交量 | 手 | |
| f7 | 振幅 | % | |
| f9 | PE(动态) | 倍 | 负值=亏损 |
| f12 | 代码 | — | |
| f14 | 名称 | — | |
| f15 | 最高价 | 元 | |
| f16 | 最低价 | 元 | |
| f17 | 今开 | 元 | |
| f18 | 昨收 | 元 | |
| f20 | 总市值 | **元** | ⚠️需÷1e8转亿 |
| f21 | 流通市值 | **元** | ⚠️需÷1e8转亿 |
| f23 | PB | 倍 | |
| f100 | 行业名称 | — | |
| f115 | PE(静态) | 倍 | |
| f127 | ROE | % | 负值=亏损 |
| f162 | PE(TTM) | 倍 | |
| f163 | PS(TTM) | 倍 | |
| f167 | 每股收益 | 元 | |
| f170 | 营收同比增长率 | % | |
| f171 | 净利润同比增长率 | % | |
| f173 | 毛利率 | % | |

**⚠️ push2 注意：不要加 headers，否则返回空。市值是元不是亿。**

---

## datacenter 同行对比字段

### 成长性 (RPT_PCF10_INDUSTRY_GROWTH)

| 字段 | 含义 |
|------|------|
| CORRE_SECURITY_CODE | 代码 |
| CORRE_SECURITY_NAME | 简称 |
| YYSR_3Y | 营收增速-3年CAGR |
| YYSRTB | 营收增速-24A |
| YYSRTTM | 营收增速-TTM |
| YYSR_1E ~ YYSR_3E | 营收增速-25E/26E/27E |
| JLR_3Y | 净利增速-3年CAGR |
| JLRTB | 净利增速-24A |
| JLRTTM | 净利增速-TTM |
| JLR_1E ~ JLR_3E | 净利增速-25E/26E/27E |
| MGSY_3Y | EPS增速-3年CAGR |
| MGSYTB | EPS增速-24A |
| PAIMING | 排名 |

### 估值 (RPT_PCF10_INDUSTRY_CVALUE)

| 字段 | 含义 |
|------|------|
| PE_TTM | PE-TTM |
| PE_1Y ~ PE_3Y | PE-25E/26E/27E（前瞻PE） |
| PB | PB-24A |
| PB_MRQ | PB-MRQ |
| PS_TTM | PS-TTM |
| PEG | PEG |
| QYBS | EV/EBITDA |

### 规模 (RPT_PCF10_INDUSTRY_MARKET)

| 字段 | 含义 | 单位 |
|------|------|------|
| TOTAL_CAP | 总市值 | **元** |
| TOTAL_OPERATEINCOME | 营业收入 | **元** |
| NETPROFIT | 净利润 | **元** |
| FREECAP | 流通市值 | **元** |
| TOTAL_CAP_RANK | 市值排名 | — |

### 港股 reportName 映射

| A股 | 港股 | source |
|-----|------|--------|
| RPT_PCF10_INDUSTRY_GROWTH | RPT_PCF10_INDUSTRY_HKGROWTH | F10 |
| RPT_PCF10_INDUSTRY_CVALUE | RPT_PCF10_INDUSTRY_HKCVALUE | F10 |
| RPT_PCF10_INDUSTRY_MARKET | RPT_PCF10_INDUSTRY_SCALE | F10 |

### 港股规模字段
- HKTOTAL_MARKET_CAP（总市值）
- OPERATE_INCOME（营业收入）
- GROSS_PROFIT（毛利）

---

## API Base URLs

```
行业列表/成分股: https://push2.eastmoney.com/api/qt/clist/get
同行对比: https://datacenter.eastmoney.com/securities/api/data/v1/get
板块K线: https://push2his.eastmoney.com/api/qt/stock/kline/get
资金流向: https://datacenter.eastmoney.com/api/data/v1/get
美股价格: https://query1.finance.yahoo.com/v8/finance/chart（需代理 --proxy http://127.0.0.1:7897）
```

## 不可用的 API（已验证）

- RPT_PCF10_INDUSTRY_DUPONT — 返回 null，杜邦分析不可用
- push2 加 User-Agent/Referer headers — 返回空
