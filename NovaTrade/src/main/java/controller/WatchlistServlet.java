package controller;

import util.DBConnection;
import util.JsonUtil;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.io.PrintWriter;
import java.sql.*;
import java.util.*;

@WebServlet("/api/watchlist")
public class WatchlistServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            out.println(JsonUtil.errorResponse("Not logged in"));
            return;
        }

        int userId = (Integer) session.getAttribute("userId");
        String action = request.getParameter("action");
        
        if ("list".equals(action)) {
            getWatchlist(userId, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Get user's watchlist
     */
    private void getWatchlist(int userId, PrintWriter out) {
        String sql = "SELECT w.watchlist_id, w.ticker, s.company_name, s.industry, sp.close_price, sp.price_change_pct " +
                    "FROM watchlist w " +
                    "JOIN stocks s ON w.ticker = s.ticker " +
                    "LEFT JOIN stock_prices sp ON s.ticker = sp.ticker " +
                    "WHERE w.user_id = ? " +
                    "ORDER BY w.created_at DESC";
        
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId);
            ResultSet rs = pstmt.executeQuery();
            
            List<Map<String, Object>> watchlist = new ArrayList<>();
            while (rs.next()) {
                Map<String, Object> item = new HashMap<>();
                item.put("watchlistId", rs.getInt("watchlist_id"));
                item.put("ticker", rs.getString("ticker"));
                item.put("companyName", rs.getString("company_name"));
                item.put("industry", rs.getString("industry"));
                item.put("closePrice", rs.getDouble("close_price"));
                item.put("changePercent", rs.getDouble("price_change_pct"));
                watchlist.add(item);
            }
            
            out.println(JsonUtil.successResponse(watchlist));
        } catch (SQLException e) {
            System.err.println("Error getting watchlist: " + e.getMessage());
            out.println(JsonUtil.errorResponse("Failed to get watchlist"));
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            out.println(JsonUtil.errorResponse("Not logged in"));
            return;
        }

        int userId = (Integer) session.getAttribute("userId");
        String action = request.getParameter("action");

        if ("add".equals(action)) {
            addToWatchlist(userId, request, out);
        } else if ("remove".equals(action)) {
            removeFromWatchlist(userId, request, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Add stock to watchlist
     */
    private void addToWatchlist(int userId, HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        
        if (ticker == null || ticker.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        // Check if already in watchlist
        if (isInWatchlist(userId, ticker)) {
            out.println(JsonUtil.errorResponse("Stock already in watchlist"));
            return;
        }

        String sql = "INSERT INTO watchlist (user_id, ticker) VALUES (?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId);
            pstmt.setString(2, ticker);
            
            if (pstmt.executeUpdate() > 0) {
                out.println(JsonUtil.successResponse("Stock added to watchlist"));
            } else {
                out.println(JsonUtil.errorResponse("Failed to add stock"));
            }
        } catch (SQLException e) {
            System.err.println("Error adding to watchlist: " + e.getMessage());
            out.println(JsonUtil.errorResponse("Failed to add stock"));
        }
    }

    /**
     * Remove stock from watchlist
     */
    private void removeFromWatchlist(int userId, HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        
        if (ticker == null || ticker.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        String sql = "DELETE FROM watchlist WHERE user_id = ? AND ticker = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId);
            pstmt.setString(2, ticker);
            
            if (pstmt.executeUpdate() > 0) {
                out.println(JsonUtil.successResponse("Stock removed from watchlist"));
            } else {
                out.println(JsonUtil.errorResponse("Stock not in watchlist"));
            }
        } catch (SQLException e) {
            System.err.println("Error removing from watchlist: " + e.getMessage());
            out.println(JsonUtil.errorResponse("Failed to remove stock"));
        }
    }

    /**
     * Check if stock is in watchlist
     */
    private boolean isInWatchlist(int userId, String ticker) {
        String sql = "SELECT COUNT(*) FROM watchlist WHERE user_id = ? AND ticker = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            
            pstmt.setInt(1, userId);
            pstmt.setString(2, ticker);
            ResultSet rs = pstmt.executeQuery();
            
            if (rs.next()) {
                return rs.getInt(1) > 0;
            }
        } catch (SQLException e) {
            System.err.println("Error checking watchlist: " + e.getMessage());
        }
        return false;
    }
}
