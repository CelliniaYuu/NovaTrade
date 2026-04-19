package dao;

import model.Stock;
import util.DBConnection;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class StockDAO {

    /**
     * Add a new stock
     */
    public boolean addStock(Stock stock) {
        String sql = "INSERT INTO stocks (ticker, company_name, exchange, industry, market_cap) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, stock.getTicker());
            pstmt.setString(2, stock.getCompanyName());
            pstmt.setString(3, stock.getExchange());
            pstmt.setString(4, stock.getIndustry());
            pstmt.setDouble(5, stock.getMarketCap());

            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error adding stock: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Get stock by ticker
     */
    public Stock getStockByTicker(String ticker) {
        String sql = "SELECT * FROM stocks WHERE ticker = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                return mapRowToStock(rs);
            }
        } catch (SQLException e) {
            System.err.println("Error getting stock: " + e.getMessage());
            e.printStackTrace();
        }
        return null;
    }

    /**
     * Get all stocks
     */
    public List<Stock> getAllStocks() {
        List<Stock> stocks = new ArrayList<>();
        String sql = "SELECT * FROM stocks ORDER BY ticker ASC";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement()) {

            ResultSet rs = stmt.executeQuery(sql);
            while (rs.next()) {
                stocks.add(mapRowToStock(rs));
            }
        } catch (SQLException e) {
            System.err.println("Error getting all stocks: " + e.getMessage());
            e.printStackTrace();
        }
        return stocks;
    }

    /**
     * Get stocks by industry
     */
    public List<Stock> getStocksByIndustry(String industry) {
        List<Stock> stocks = new ArrayList<>();
        String sql = "SELECT * FROM stocks WHERE industry = ? ORDER BY ticker ASC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, industry);
            ResultSet rs = pstmt.executeQuery();
            while (rs.next()) {
                stocks.add(mapRowToStock(rs));
            }
        } catch (SQLException e) {
            System.err.println("Error getting stocks by industry: " + e.getMessage());
            e.printStackTrace();
        }
        return stocks;
    }

    /**
     * Update stock
     */
    public boolean updateStock(Stock stock) {
        String sql = "UPDATE stocks SET company_name = ?, exchange = ?, industry = ?, market_cap = ? WHERE ticker = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, stock.getCompanyName());
            pstmt.setString(2, stock.getExchange());
            pstmt.setString(3, stock.getIndustry());
            pstmt.setDouble(4, stock.getMarketCap());
            pstmt.setString(5, stock.getTicker());

            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error updating stock: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Delete stock
     */
    public boolean deleteStock(String ticker) {
        String sql = "DELETE FROM stocks WHERE ticker = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error deleting stock: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Check if stock exists
     */
    public boolean isStockExists(String ticker) {
        String sql = "SELECT COUNT(*) FROM stocks WHERE ticker = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                return rs.getInt(1) > 0;
            }
        } catch (SQLException e) {
            System.err.println("Error checking stock: " + e.getMessage());
            e.printStackTrace();
        }
        return false;
    }

    /**
     * Map ResultSet row to Stock object
     */
    private Stock mapRowToStock(ResultSet rs) throws SQLException {
        Stock stock = new Stock();
        stock.setTicker(rs.getString("ticker"));
        stock.setCompanyName(rs.getString("company_name"));
        stock.setExchange(rs.getString("exchange"));
        stock.setIndustry(rs.getString("industry"));
        stock.setMarketCap(rs.getDouble("market_cap"));
        return stock;
    }
}
