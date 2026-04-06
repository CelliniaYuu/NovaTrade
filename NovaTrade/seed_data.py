"""
NovaTrade – Seed Data Generator
Sinh dữ liệu giả và insert vào MySQL (stock_system)
Chạy: python seed_data.py
"""

import pymysql
import random
import math
from datetime import datetime, timedelta

# ── Cấu hình kết nối DB ──────────────────────────────
DB_CONFIG = {
    "host":     "localhost",
    "user":     "root",
    "password": "123456",   # ← đổi thành password của bạn
    "database": "stock_system",
    "charset":  "utf8mb4",
}

# ── Danh sách cổ phiếu mẫu ───────────────────────────
STOCKS = [
    {"ticker": "VNM",  "company_name": "Công ty CP Sữa Việt Nam",          "exchange": "HSX", "industry": "Thực phẩm",      "market_cap": 165000},
    {"ticker": "VIC",  "company_name": "Tập đoàn Vingroup",                "exchange": "HSX", "industry": "Bất động sản",   "market_cap": 320000},
    {"ticker": "VHM",  "company_name": "Công ty CP Vinhomes",              "exchange": "HSX", "industry": "Bất động sản",   "market_cap": 280000},
    {"ticker": "TCB",  "company_name": "Ngân hàng Techcombank",            "exchange": "HSX", "industry": "Ngân hàng",      "market_cap": 175000},
    {"ticker": "SHB",  "company_name": "Ngân hàng TMCP Sài Gòn – Hà Nội", "exchange": "HSX", "industry": "Ngân hàng",      "market_cap": 65000},
    {"ticker": "FPT",  "company_name": "Công ty CP FPT",                   "exchange": "HSX", "industry": "Công nghệ",      "market_cap": 145000},
    {"ticker": "HPG",  "company_name": "Tập đoàn Hòa Phát",               "exchange": "HSX", "industry": "Thép",           "market_cap": 195000},
    {"ticker": "MWG",  "company_name": "Công ty CP Thế Giới Di Động",      "exchange": "HSX", "industry": "Bán lẻ",         "market_cap": 55000},
]

# Giá khởi đầu cho mỗi mã (nghìn đồng)
START_PRICES = {
    "VNM": 82.0, "VIC": 48.5, "VHM": 42.0, "TCB": 38.2,
    "SHB": 15.0, "FPT": 125.0, "HPG": 28.5, "MWG": 65.0,
}

# ── Utility functions ─────────────────────────────────

def calc_rsi(prices, period=14):
    if len(prices) < period + 1:
        return None
    deltas = [prices[i] - prices[i-1] for i in range(1, len(prices))]
    gains  = [d for d in deltas[-period:] if d > 0]
    losses = [-d for d in deltas[-period:] if d < 0]
    avg_gain = sum(gains) / period if gains else 0
    avg_loss = sum(losses) / period if losses else 0.0001
    rs = avg_gain / avg_loss
    return round(100 - 100 / (1 + rs), 2)

def calc_ma(prices, period=20):
    if len(prices) < period:
        return None
    return round(sum(prices[-period:]) / period, 2)

def calc_ema(prices, period):
    if len(prices) < period:
        return None
    k = 2 / (period + 1)
    ema = sum(prices[:period]) / period
    for p in prices[period:]:
        ema = p * k + ema * (1 - k)
    return round(ema, 4)

def calc_macd(prices):
    ema12 = calc_ema(prices, 12)
    ema26 = calc_ema(prices, 26)
    if ema12 is None or ema26 is None:
        return None, None
    macd = round(ema12 - ema26, 4)
    return macd, None  # signal tính riêng

def calc_volume_spike(volumes, current_vol, period=10):
    if len(volumes) < period:
        return None
    avg = sum(volumes[-period:]) / period
    return round(current_vol / avg * 100, 2) if avg > 0 else None

def generate_price_series(start_price, days=180):
    """Sinh chuỗi giá ngẫu nhiên kiểu random walk"""
    prices, opens, highs, lows, volumes = [], [], [], [], []
    price = start_price
    for _ in range(days):
        change_pct = random.gauss(0.0003, 0.018)   # drift nhẹ lên, std ~1.8%
        open_p  = round(price * (1 + random.uniform(-0.005, 0.005)), 2)
        close_p = round(price * (1 + change_pct), 2)
        high_p  = round(max(open_p, close_p) * (1 + random.uniform(0, 0.012)), 2)
        low_p   = round(min(open_p, close_p) * (1 - random.uniform(0, 0.012)), 2)
        vol     = random.randint(500_000, 8_000_000)

        prices.append(close_p)
        opens.append(open_p)
        highs.append(high_p)
        lows.append(low_p)
        volumes.append(vol)
        price = close_p

    return opens, prices, highs, lows, volumes

# ── Main seeding ──────────────────────────────────────

def seed(conn):
    cur = conn.cursor()

    # 1. Stocks
    print("→ Inserting stocks...")
    for s in STOCKS:
        cur.execute("""
            INSERT IGNORE INTO stocks (ticker, company_name, exchange, industry, market_cap)
            VALUES (%s, %s, %s, %s, %s)
        """, (s["ticker"], s["company_name"], s["exchange"], s["industry"], s["market_cap"]))

    # 2. Users
    print("→ Inserting users...")
    users = [
        (1, "admin",   "admin@novatrade.vn",   "$2b$12$ADMIN_HASH_PLACEHOLDER",  "male",   "admin"),
        (2, "alice",   "alice@example.com",    "$2b$12$USER_HASH_PLACEHOLDER",   "female", "user"),
        (3, "bob",     "bob@example.com",      "$2b$12$USER_HASH_PLACEHOLDER",   "male",   "user"),
        (4, "charlie", "charlie@example.com",  "$2b$12$USER_HASH_PLACEHOLDER",   "male",   "user"),
    ]
    for u in users:
        cur.execute("""
            INSERT IGNORE INTO users (user_id, username, email, password, gender, role)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, u)

    # 3. Stock prices + Technical indicators
    print("→ Generating price history & technical indicators...")
    base_date = datetime.now() - timedelta(days=180)

    for stock in STOCKS:
        ticker = stock["ticker"]
        start  = START_PRICES[ticker]
        opens, closes, highs, lows, vols = generate_price_series(start, days=180)

        price_ids = []
        for i in range(180):
            dt = base_date + timedelta(days=i)
            if dt.weekday() >= 5:   # bỏ cuối tuần
                continue

            prev_close = closes[i-1] if i > 0 else closes[i]
            pct_change = round((closes[i] - prev_close) / prev_close * 100, 4)

            cur.execute("""
                INSERT INTO stock_prices
                  (ticker, recorded_at, open_price, close_price, high_price, low_price, volume, price_change_pct)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            """, (ticker, dt, opens[i], closes[i], highs[i], lows[i], vols[i], pct_change))
            price_ids.append(cur.lastrowid)

            # Tính chỉ số kỹ thuật
            hist_close = closes[:i+1]
            hist_vol   = vols[:i+1]

            ma20         = calc_ma(hist_close, 20)
            rsi          = calc_rsi(hist_close, 14)
            macd_val, _  = calc_macd(hist_close)
            vol_spike    = calc_volume_spike(hist_vol[:-1], vols[i], 10)

            # Signal line = EMA9 của MACD (đơn giản hóa)
            signal_line = round(macd_val * 0.88, 4) if macd_val else None

            cur.execute("""
                INSERT INTO technical_indicators
                  (ticker, recorded_at, ma20, rsi, macd, signal_line, volume_spike)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (ticker, dt, ma20, rsi, macd_val, signal_line, vol_spike))

        print(f"   {ticker}: {len(price_ids)} records inserted")

    # 4. Financial reports (theo quý)
    print("→ Inserting financial reports...")
    quarters = [(2024,1),(2024,2),(2024,3),(2024,4),(2025,1),(2025,2),(2025,3),(2025,4)]

    for stock in STOCKS:
        ticker = stock["ticker"]
        base_rev = random.uniform(3000, 20000)
        base_profit = base_rev * random.uniform(0.08, 0.25)

        prev_profit = None
        for (year, q) in quarters:
            rev     = round(base_rev * (1 + random.uniform(-0.12, 0.18)), 2)
            profit  = round(base_profit * (1 + random.uniform(-0.20, 0.30)), 2)
            margin  = round(profit / rev * 100, 2)
            assets  = round(rev * random.uniform(2.5, 6), 2)
            equity  = round(assets * random.uniform(0.25, 0.55), 2)
            shares  = round(random.uniform(800, 5000), 2)      # triệu CP
            growth  = round((profit - prev_profit) / abs(prev_profit) * 100, 2) if prev_profit else 0.0
            prev_profit = profit

            cur.execute("""
                INSERT INTO financial_reports
                  (ticker, year, quarter, revenue, net_profit, net_margin,
                   total_assets, equity, shares_outstanding, profit_growth_pct)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (ticker, year, q, rev, profit, margin, assets, equity, shares, growth))

    # 5. Financial indicators (tính từ financial_reports)
    print("→ Calculating financial indicators...")
    cur.execute("SELECT * FROM financial_reports ORDER BY ticker, year, quarter")
    reports = cur.fetchall()
    cols = [d[0] for d in cur.description]

    # Lấy giá đóng cửa gần nhất cho mỗi mã
    latest_prices = {}
    for s in STOCKS:
        cur.execute("""
            SELECT close_price FROM stock_prices
            WHERE ticker = %s ORDER BY recorded_at DESC LIMIT 1
        """, (s["ticker"],))
        row = cur.fetchone()
        latest_prices[s["ticker"]] = row[0] if row else START_PRICES[s["ticker"]]

    for r in reports:
        row = dict(zip(cols, r))
        ticker  = row["ticker"]
        price   = latest_prices.get(ticker, 50)
        shares  = row["shares_outstanding"] or 1
        profit  = row["net_profit"] or 1
        assets  = row["total_assets"] or 1
        equity  = row["equity"] or 1
        rev     = row["revenue"] or 1

        eps  = round(profit / shares, 4)
        pe   = round(price / eps, 2) if eps > 0 else None
        bvps = round(equity / shares, 4)
        pb   = round(price / bvps, 2) if bvps > 0 else None
        ps   = round((price * shares) / rev, 2)
        roe  = round(profit / equity * 100, 2)
        roa  = round(profit / assets * 100, 2)
        date = datetime(row["year"], row["quarter"]*3, 28).date()

        cur.execute("""
            INSERT INTO financial_indicators
              (ticker, date, pe, pb, ps, eps, roe, roa)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """, (ticker, date, pe, pb, ps, eps, roe, roa))

    # 6. Watchlist mẫu
    print("→ Inserting watchlist...")
    watchlist = [
        (2, "VNM"), (2, "FPT"), (2, "HPG"),
        (3, "VIC"), (3, "TCB"),
        (4, "MWG"), (4, "VHM"), (4, "SHB"),
    ]
    for (uid, ticker) in watchlist:
        cur.execute("""
            INSERT IGNORE INTO watchlist (user_id, ticker)
            VALUES (%s, %s)
        """, (uid, ticker))

    # 7. Alerts mẫu
    print("→ Inserting alerts...")
    alerts = [
        (2, "VNM", "RSI_OVERBOUGHT",  70.0, True),
        (2, "FPT", "VOLUME_SPIKE",   150.0, True),
        (3, "VIC", "RSI_OVERSOLD",    30.0, True),
        (3, "TCB", "PRICE_CHANGE",     5.0, True),
    ]
    for (uid, ticker, atype, threshold, active) in alerts:
        cur.execute("""
            INSERT IGNORE INTO alerts (user_id, ticker, alert_type, threshold, is_active)
            VALUES (%s, %s, %s, %s, %s)
        """, (uid, ticker, atype, threshold, active))

    conn.commit()
    cur.close()
    print("\n✅ Seed data hoàn tất!")
    print(f"   • {len(STOCKS)} mã cổ phiếu")
    print(f"   • ~{len(STOCKS)*130} bản ghi giá (180 ngày, bỏ cuối tuần)")
    print(f"   • ~{len(STOCKS)*130} bản ghi chỉ số kỹ thuật")
    print(f"   • {len(STOCKS)*len(quarters)} bản ghi báo cáo tài chính")
    print(f"   • {len(STOCKS)*len(quarters)} bản ghi chỉ số tài chính")

# ── Entry point ───────────────────────────────────────

if __name__ == "__main__":
    print("🔗 Connecting to MySQL...")
    try:
        conn = pymysql.connect(**DB_CONFIG)
        print("✓ Connected!\n")
        seed(conn)
        conn.close()
    except Exception as e:
        print(f"❌ Lỗi: {e}")
        print("   Kiểm tra lại DB_CONFIG và đảm bảo database stock_system đã được tạo.")