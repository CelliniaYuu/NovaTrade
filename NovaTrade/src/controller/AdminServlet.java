package controller;

import dao.UserDAO;
import dao.StockDAO;
import model.User;
import model.Stock;
import util.JsonUtil;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.*;

@WebServlet("/api/admin")
public class AdminServlet extends HttpServlet {
    private UserDAO userDAO = new UserDAO();
    private StockDAO stockDAO = new StockDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        if (!isAdmin(request)) {
            out.println(JsonUtil.errorResponse("Admin access required"));
            return;
        }

        String action = request.getParameter("action");
        
        if ("users".equals(action)) {
            getAllUsers(out);
        } else if ("stats".equals(action)) {
            getStats(out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Get all users (admin only)
     */
    private void getAllUsers(PrintWriter out) {
        List<User> users = userDAO.getAllUsers();
        out.println(JsonUtil.successResponse(users));
    }

    /**
     * Get system statistics (admin only)
     */
    private void getStats(PrintWriter out) {
        Map<String, Object> stats = new HashMap<>();
        
        try {
            List<User> allUsers = userDAO.getAllUsers();
            List<Stock> allStocks = stockDAO.getAllStocks();
            
            stats.put("totalUsers", allUsers.size());
            stats.put("totalStocks", allStocks.size());
            
            long adminCount = allUsers.stream()
                    .filter(u -> "admin".equals(u.getRole()))
                    .count();
            stats.put("adminCount", adminCount);
            
            // Industry breakdown
            Map<String, Long> industryCount = new HashMap<>();
            allStocks.forEach(stock -> 
                industryCount.merge(stock.getIndustry(), 1L, Long::sum)
            );
            stats.put("industries", industryCount);
            
            out.println(JsonUtil.successResponse(stats));
        } catch (Exception e) {
            System.err.println("Error getting stats: " + e.getMessage());
            out.println(JsonUtil.errorResponse("Failed to get statistics"));
        }
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        if (!isAdmin(request)) {
            out.println(JsonUtil.errorResponse("Admin access required"));
            return;
        }

        String action = request.getParameter("action");

        if ("updateUser".equals(action)) {
            updateUser(request, out);
        } else if ("deleteUser".equals(action)) {
            deleteUser(request, out);
        } else if ("promoteUser".equals(action)) {
            promoteUser(request, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Update user (admin only)
     */
    private void updateUser(HttpServletRequest request, PrintWriter out) {
        try {
            int userId = Integer.parseInt(request.getParameter("userId"));
            String email = request.getParameter("email");
            String gender = request.getParameter("gender");

            User user = userDAO.getUserById(userId);
            if (user == null) {
                out.println(JsonUtil.errorResponse("User not found"));
                return;
            }

            user.setEmail(email);
            user.setGender(gender);

            if (userDAO.updateUser(user)) {
                out.println(JsonUtil.successResponse("User updated successfully"));
            } else {
                out.println(JsonUtil.errorResponse("Failed to update user"));
            }
        } catch (NumberFormatException e) {
            out.println(JsonUtil.errorResponse("Invalid user ID"));
        }
    }

    /**
     * Delete user (admin only)
     */
    private void deleteUser(HttpServletRequest request, PrintWriter out) {
        try {
            int userId = Integer.parseInt(request.getParameter("userId"));

            if (userDAO.deleteUser(userId)) {
                out.println(JsonUtil.successResponse("User deleted successfully"));
            } else {
                out.println(JsonUtil.errorResponse("Failed to delete user"));
            }
        } catch (NumberFormatException e) {
            out.println(JsonUtil.errorResponse("Invalid user ID"));
        }
    }

    /**
     * Promote user to admin (admin only)
     */
    private void promoteUser(HttpServletRequest request, PrintWriter out) {
        try {
            int userId = Integer.parseInt(request.getParameter("userId"));

            User user = userDAO.getUserById(userId);
            if (user == null) {
                out.println(JsonUtil.errorResponse("User not found"));
                return;
            }

            user.setRole("admin");
            if (userDAO.updateUser(user)) {
                out.println(JsonUtil.successResponse("User promoted to admin"));
            } else {
                out.println(JsonUtil.errorResponse("Failed to promote user"));
            }
        } catch (NumberFormatException e) {
            out.println(JsonUtil.errorResponse("Invalid user ID"));
        }
    }

    /**
     * Check if user is admin
     */
    private boolean isAdmin(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null || session.getAttribute("role") == null) {
            return false;
        }
        return "admin".equals(session.getAttribute("role"));
    }
}
