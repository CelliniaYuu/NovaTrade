package dao;

import model.TechnicalIndicator;
import util.DBConnection;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class IndicatorDAO {

    /**
     * Add a new technical indicator record
     */
    public boolean addIndicator(TechnicalIndicator indicator) {
        String sql = "INSERT INTO technical_indicators (ticker, recorded_at, ma20, rsi, macd, signal_line, volume_spike) " +
                    "VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, indicator.getTicker());
            pstmt.setTimestamp(2, Timestamp.valueOf(indicator.getRecordedAt()));
            pstmt.setDouble(3, indicator.getMa20());
            pstmt.setDouble(4, indicator.getRsi());
            pstmt.setDouble(5, indicator.getMacd());
            pstmt.setDouble(6, indicator.getSignalLine());
            pstmt.setDouble(7, indicator.getVolumeSpike());

            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error adding indicator: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Get latest indicator for a stock
     */
    public TechnicalIndicator getLatestIndicator(String ticker) {
        String sql = "SELECT * FROM technical_indicators WHERE ticker = ? ORDER BY recorded_at DESC LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            ResultSet rs = pstmt.executeQuery();
            if (rs.next()) {
                return mapRowToIndicator(rs);
            }
        } catch (SQLException e) {
            System.err.println("Error getting latest indicator: " + e.getMessage());
            e.printStackTrace();
        }
        return null;
    }

    /**
     * Get indicator history (last N days)
     */
    public List<TechnicalIndicator> getIndicatorHistory(String ticker, int days) {
        List<TechnicalIndicator> indicators = new ArrayList<>();
        String sql = "SELECT * FROM technical_indicators WHERE ticker = ? AND recorded_at >= DATE_SUB(NOW(), INTERVAL ? DAY) ORDER BY recorded_at ASC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            pstmt.setInt(2, days);
            ResultSet rs = pstmt.executeQuery();
            while (rs.next()) {
                indicators.add(mapRowToIndicator(rs));
            }
        } catch (SQLException e) {
            System.err.println("Error getting indicator history: " + e.getMessage());
            e.printStackTrace();
        }
        return indicators;
    }

    /**
     * Get all indicators for a stock
     */
    public List<TechnicalIndicator> getIndicatorsByTicker(String ticker) {
        List<TechnicalIndicator> indicators = new ArrayList<>();
        String sql = "SELECT * FROM technical_indicators WHERE ticker = ? ORDER BY recorded_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setString(1, ticker);
            ResultSet rs = pstmt.executeQuery();
            while (rs.next()) {
                indicators.add(mapRowToIndicator(rs));
            }
        } catch (SQLException e) {
            System.err.println("Error getting indicators by ticker: " + e.getMessage());
            e.printStackTrace();
        }
        return indicators;
    }

    /**
     * Update indicator record
     */
    public boolean updateIndicator(TechnicalIndicator indicator) {
        String sql = "UPDATE technical_indicators SET ma20 = ?, rsi = ?, macd = ?, signal_line = ?, volume_spike = ? WHERE indicator_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setDouble(1, indicator.getMa20());
            pstmt.setDouble(2, indicator.getRsi());
            pstmt.setDouble(3, indicator.getMacd());
            pstmt.setDouble(4, indicator.getSignalLine());
            pstmt.setDouble(5, indicator.getVolumeSpike());
            pstmt.setInt(6, indicator.getIndicatorId());

            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error updating indicator: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Delete indicator record
     */
    public boolean deleteIndicator(int indicatorId) {
        String sql = "DELETE FROM technical_indicators WHERE indicator_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, indicatorId);
            return pstmt.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("Error deleting indicator: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }

    /**
     * Map ResultSet row to TechnicalIndicator object
     */
    private TechnicalIndicator mapRowToIndicator(ResultSet rs) throws SQLException {
        TechnicalIndicator indicator = new TechnicalIndicator();
        indicator.setIndicatorId(rs.getInt("indicator_id"));
        indicator.setTicker(rs.getString("ticker"));

        Timestamp ts = rs.getTimestamp("recorded_at");
        if (ts != null) {
            indicator.setRecordedAt(ts.toLocalDateTime());
        }

        indicator.setMa20(rs.getDouble("ma20"));
        indicator.setRsi(rs.getDouble("rsi"));
        indicator.setMacd(rs.getDouble("macd"));
        indicator.setSignalLine(rs.getDouble("signal_line"));
        indicator.setVolumeSpike(rs.getDouble("volume_spike"));

        return indicator;
    }
}
