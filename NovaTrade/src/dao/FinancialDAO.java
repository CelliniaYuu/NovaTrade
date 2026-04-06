package dao;

import util.DBConnection;
import java.sql.*;
import java.util.HashMap;
import java.util.Map;

public class FinancialDAO {

    /**
     * Get financial indicators (P/E, P/B, ROE, etc.) for a stock
     */
    public Map<String, Object> getFinancialIndicators(String ticker) {
        Map<String, Object> indicators = new HashMap<>();
        String sql = "SELECT pe, pb, ps, eps, roe, roa FROM financial_indicators WHERE ticker = ? ORDER BY date DESC LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                indicators.put("pe", rs.getDouble("pe"));
                indicators.put("pb", rs.getDouble("pb"));
                indicators.put("ps", rs.getDouble("ps"));
                indicators.put("eps", rs.getDouble("eps"));
                indicators.put("roe", rs.getDouble("roe"));
                indicators.put("roa", rs.getDouble("roa"));
            }
        } catch (SQLException e) {
            System.err.println("Error getting financial indicators: " + e.getMessage());
            e.printStackTrace();
        }
        return indicators;
    }

    /**
     * Get financial report (revenue, profit, assets, etc.) for a stock
     */
    public Map<String, Object> getFinancialReport(String ticker, int year) {
        Map<String, Object> report = new HashMap<>();
        String sql = "SELECT * FROM financial_reports WHERE ticker = ? AND year = ? LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            pstmt.setInt(2, year);
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                report.put("ticker", rs.getString("ticker"));
                report.put("year", rs.getInt("year"));
                report.put("quarter", rs.getInt("quarter"));
                report.put("revenue", rs.getDouble("revenue"));
                report.put("netProfit", rs.getDouble("net_profit"));
                report.put("netMargin", rs.getDouble("net_margin"));
                report.put("totalAssets", rs.getDouble("total_assets"));
                report.put("equity", rs.getDouble("equity"));
                report.put("sharesOutstanding", rs.getDouble("shares_outstanding"));
                report.put("profitGrowthPct", rs.getDouble("profit_growth_pct"));
            }
        } catch (SQLException e) {
            System.err.println("Error getting financial report: " + e.getMessage());
            e.printStackTrace();
        }
        return report;
    }

    /**
     * Get quarterly financial reports for a stock
     */
    public Map<String, Object> getQuarterlyReport(String ticker, int year, int quarter) {
        Map<String, Object> report = new HashMap<>();
        String sql = "SELECT * FROM financial_reports WHERE ticker = ? AND year = ? AND quarter = ? LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            pstmt.setInt(2, year);
            pstmt.setInt(3, quarter);
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                report.put("ticker", rs.getString("ticker"));
                report.put("year", rs.getInt("year"));
                report.put("quarter", rs.getInt("quarter"));
                report.put("revenue", rs.getDouble("revenue"));
                report.put("netProfit", rs.getDouble("net_profit"));
                report.put("netMargin", rs.getDouble("net_margin"));
                report.put("totalAssets", rs.getDouble("total_assets"));
                report.put("equity", rs.getDouble("equity"));
                report.put("sharesOutstanding", rs.getDouble("shares_outstanding"));
                report.put("profitGrowthPct", rs.getDouble("profit_growth_pct"));
            }
        } catch (SQLException e) {
            System.err.println("Error getting quarterly report: " + e.getMessage());
            e.printStackTrace();
        }
        return report;
    }

    /**
     * Add financial indicator record
     */
    public boolean addFinancialIndicator(String ticker, double pe, double pb, double ps, double eps, double roe, double roa) {
        String sql = "INSERT INTO financial_indicators (ticker, date, pe, pb, ps, eps, roe, roa) VALUES (?, CURDATE(), ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            pstmt.setDouble(2, pe);
            pstmt.setDouble(3, pb);
            pstmt.setDouble(4, ps);
            pstmt.setDouble(5, eps);
            pstmt.setDouble(6, roe);
            pstmt.setDouble(7, roa);

            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error adding financial indicator: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Get latest financial indicators history (last N months)
     */
    public Map<String, Object> getFinancialHistory(String ticker, int months) {
        Map<String, Object> history = new HashMap<>();
        String sql = "SELECT * FROM financial_reports WHERE ticker = ? AND year >= YEAR(DATE_SUB(NOW(), INTERVAL ? MONTH)) ORDER BY year DESC, quarter DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            pstmt.setInt(2, months);
            ResultSet rs = pstmt.executeQuery();
            int count = 0;
            while (rs.next() && count < 4) { // Last 4 quarters
                Map<String, Object> report = new HashMap<>();
                report.put("year", rs.getInt("year"));
                report.put("quarter", rs.getInt("quarter"));
                report.put("revenue", rs.getDouble("revenue"));
                report.put("netProfit", rs.getDouble("net_profit"));
                report.put("profitGrowthPct", rs.getDouble("profit_growth_pct"));
                history.put("Q" + count, report);
                count++;
            }
        } catch (SQLException e) {
            System.err.println("Error getting financial history: " + e.getMessage());
            e.printStackTrace();
        }
        return history;
    }
}
