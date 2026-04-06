package controller;

import dao.UserDAO;
import model.User;
import util.JsonUtil;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.io.PrintWriter;

@WebServlet("/api/auth")
public class AuthServlet extends HttpServlet {
    private UserDAO userDAO = new UserDAO();

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        String action = request.getParameter("action");

        if ("login".equals(action)) {
            handleLogin(request, response, out);
        } else if ("register".equals(action)) {
            handleRegister(request, response, out);
        } else if ("logout".equals(action)) {
            handleLogout(request, response, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Handle user login
     */
    private void handleLogin(HttpServletRequest request, HttpServletResponse response, PrintWriter out) {
        String username = request.getParameter("username");
        String password = request.getParameter("password");

        if (username == null || username.trim().isEmpty() || password == null || password.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Username and password are required"));
            return;
        }

        User user = userDAO.getUserByUsernamePassword(username, password);
        if (user != null) {
            HttpSession session = request.getSession();
            session.setAttribute("userId", user.getUserId());
            session.setAttribute("username", user.getUsername());
            session.setAttribute("role", user.getRole());
            session.setMaxInactiveInterval(30 * 60); // 30 minutes

            out.println(JsonUtil.successResponse("Login successful"));
        } else {
            out.println(JsonUtil.errorResponse("Invalid username or password"));
        }
    }

    /**
     * Handle user registration
     */
    private void handleRegister(HttpServletRequest request, HttpServletResponse response, PrintWriter out) {
        String username = request.getParameter("username");
        String email = request.getParameter("email");
        String password = request.getParameter("password");
        String confirmPassword = request.getParameter("confirmPassword");
        String gender = request.getParameter("gender");

        // Validation
        if (username == null || username.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Username is required"));
            return;
        }
        if (email == null || email.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Email is required"));
            return;
        }
        if (password == null || password.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Password is required"));
            return;
        }
        if (!password.equals(confirmPassword)) {
            out.println(JsonUtil.errorResponse("Passwords do not match"));
            return;
        }
        if (username.length() < 3) {
            out.println(JsonUtil.errorResponse("Username must be at least 3 characters long"));
            return;
        }
        if (password.length() < 6) {
            out.println(JsonUtil.errorResponse("Password must be at least 6 characters long"));
            return;
        }

        // Check if username or email already exists
        if (userDAO.isUsernameExists(username)) {
            out.println(JsonUtil.errorResponse("Username already exists"));
            return;
        }
        if (userDAO.isEmailExists(email)) {
            out.println(JsonUtil.errorResponse("Email already exists"));
            return;
        }

        // Create new user
        User newUser = new User(username, email, password, gender, "user");
        if (userDAO.registerUser(newUser)) {
            out.println(JsonUtil.successResponse("Registration successful"));
        } else {
            out.println(JsonUtil.errorResponse("Registration failed"));
        }
    }

    /**
     * Handle user logout
     */
    private void handleLogout(HttpServletRequest request, HttpServletResponse response, PrintWriter out) {
        HttpSession session = request.getSession();
        session.invalidate();
        out.println(JsonUtil.successResponse("Logout successful"));
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        PrintWriter out = response.getWriter();
        
        HttpSession session = request.getSession(false);
        if (session != null && session.getAttribute("userId") != null) {
            int userId = (Integer) session.getAttribute("userId");
            User user = userDAO.getUserById(userId);
            if (user != null) {
                out.println(JsonUtil.successResponse(user));
            } else {
                out.println(JsonUtil.errorResponse("User not found"));
            }
        } else {
            out.println(JsonUtil.errorResponse("Not logged in"));
        }
    }
}
