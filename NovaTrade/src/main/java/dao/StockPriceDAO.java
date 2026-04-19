package dao;

import model.StockPrice;
import util.DBConnection;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class StockPriceDAO {

    /**
     * Add a new stock price record
     */
    public boolean addStockPrice(StockPrice price) {
        String sql = "INSERT INTO stock_prices (ticker, recorded_at, open_price, close_price, high_price, low_price, volume, price_change_pct) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, price.getTicker());
            pstmt.setTimestamp(2, Timestamp.valueOf(price.getRecordedAt()));
            pstmt.setDouble(3, price.getOpenPrice());
            pstmt.setDouble(4, price.getClosePrice());
            pstmt.setDouble(5, price.getHighPrice());
            pstmt.setDouble(6, price.getLowPrice());
            pstmt.setLong(7, price.getVolume());
            pstmt.setDouble(8, price.getPriceChangePct());

            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error adding stock price: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Get latest stock price
     */
    public StockPrice getLatestPrice(String ticker) {
        String sql = "SELECT * FROM stock_prices WHERE ticker = ? ORDER BY recorded_at DESC LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                return mapRowToStockPrice(rs);
            }
        } catch (SQLException e) {
            System.err.println("Error getting latest price: " + e.getMessage());
            e.printStackTrace();
        }
        return null;
    }

    /**
     * Get stock prices history (last N days)
     */
    public List<StockPrice> getPriceHistory(String ticker, int days) {
        List<StockPrice> prices = new ArrayList<>();
        String sql = "SELECT * FROM stock_prices WHERE ticker = ? AND recorded_at >= DATE_SUB(NOW(), INTERVAL ? DAY) ORDER BY recorded_at ASC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            pstmt.setInt(2, days);
            ResultSet rs = pstmt.executeQuery();
            while (rs.next()) {
                prices.add(mapRowToStockPrice(rs));
            }
        } catch (SQLException e) {
            System.err.println("Error getting price history: " + e.getMessage());
            e.printStackTrace();
        }
        return prices;
    }

    /**
     * Get all prices for a stock
     */
    public List<StockPrice> getPricesByTicker(String ticker) {
        List<StockPrice> prices = new ArrayList<>();
        String sql = "SELECT * FROM stock_prices WHERE ticker = ? ORDER BY recorded_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            ResultSet rs = pstmt.executeQuery();
            while (rs.next()) {
                prices.add(mapRowToStockPrice(rs));
            }
        } catch (SQLException e) {
            System.err.println("Error getting prices by ticker: " + e.getMessage());
            e.printStackTrace();
        }
        return prices;
    }

    /**
     * Update stock price record
     */
    public boolean updateStockPrice(StockPrice price) {
        String sql = "UPDATE stock_prices SET open_price = ?, close_price = ?, high_price = ?, low_price = ?, volume = ?, price_change_pct = ? WHERE price_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setDouble(1, price.getOpenPrice());
            pstmt.setDouble(2, price.getClosePrice());
            pstmt.setDouble(3, price.getHighPrice());
            pstmt.setDouble(4, price.getLowPrice());
            pstmt.setLong(5, price.getVolume());
            pstmt.setDouble(6, price.getPriceChangePct());
            pstmt.setInt(7, price.getPriceId());

            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error updating stock price: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Delete stock price record
     */
    public boolean deleteStockPrice(int priceId) {
        String sql = "DELETE FROM stock_prices WHERE price_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, priceId);
            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error deleting stock price: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Map ResultSet row to StockPrice object
     */
    private StockPrice mapRowToStockPrice(ResultSet rs) throws SQLException {
        StockPrice price = new StockPrice();
        price.setPriceId(rs.getInt("price_id"));
        price.setTicker(rs.getString("ticker"));

        Timestamp ts = rs.getTimestamp("recorded_at");
        if (ts != null) {
            price.setRecordedAt(ts.toLocalDateTime());
        }

        price.setOpenPrice(rs.getDouble("open_price"));
        price.setClosePrice(rs.getDouble("close_price"));
        price.setHighPrice(rs.getDouble("high_price"));
        price.setLowPrice(rs.getDouble("low_price"));
        price.setVolume(rs.getLong("volume"));
        price.setPriceChangePct(rs.getDouble("price_change_pct"));

        return price;
    }
}
