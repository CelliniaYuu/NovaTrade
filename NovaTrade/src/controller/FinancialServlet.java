package controller;

import dao.FinancialDAO;
import util.JsonUtil;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.*;

@WebServlet("/api/financial")
public class FinancialServlet extends HttpServlet {
    private FinancialDAO financialDAO = new FinancialDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        String action = request.getParameter("action");
        
        if ("indicators".equals(action)) {
            getFinancialIndicators(request, out);
        } else if ("report".equals(action)) {
            getFinancialReport(request, out);
        } else if ("quarterly".equals(action)) {
            getQuarterlyReport(request, out);
        } else if ("history".equals(action)) {
            getFinancialHistory(request, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Get financial indicators (P/E, P/B, ROE, etc.)
     */
    private void getFinancialIndicators(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        
        if (ticker == null || ticker.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        Map<String, Object> indicators = financialDAO.getFinancialIndicators(ticker);
        if (!indicators.isEmpty()) {
            out.println(JsonUtil.successResponse(indicators));
        } else {
            out.println(JsonUtil.errorResponse("No financial indicators found"));
        }
    }

    /**
     * Get financial report for a specific year
     */
    private void getFinancialReport(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        String yearStr = request.getParameter("year");
        
        if (ticker == null || ticker.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        int year = java.time.Year.now().getValue(); // Current year
        if (yearStr != null && !yearStr.isEmpty()) {
            try {
                year = Integer.parseInt(yearStr);
            } catch (NumberFormatException e) {
                out.println(JsonUtil.errorResponse("Invalid year parameter"));
                return;
            }
        }

        Map<String, Object> report = financialDAO.getFinancialReport(ticker, year);
        if (!report.isEmpty()) {
            out.println(JsonUtil.successResponse(report));
        } else {
            out.println(JsonUtil.errorResponse("No financial report found"));
        }
    }

    /**
     * Get quarterly financial report
     */
    private void getQuarterlyReport(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        String yearStr = request.getParameter("year");
        String quarterStr = request.getParameter("quarter");
        
        if (ticker == null || ticker.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        int year = java.time.Year.now().getValue();
        int quarter = 1;

        if (yearStr != null && !yearStr.isEmpty()) {
            try {
                year = Integer.parseInt(yearStr);
            } catch (NumberFormatException e) {
                out.println(JsonUtil.errorResponse("Invalid year parameter"));
                return;
            }
        }

        if (quarterStr != null && !quarterStr.isEmpty()) {
            try {
                quarter = Integer.parseInt(quarterStr);
                if (quarter < 1 || quarter > 4) {
                    out.println(JsonUtil.errorResponse("Quarter must be between 1 and 4"));
                    return;
                }
            } catch (NumberFormatException e) {
                out.println(JsonUtil.errorResponse("Invalid quarter parameter"));
                return;
            }
        }

        Map<String, Object> report = financialDAO.getQuarterlyReport(ticker, year, quarter);
        if (!report.isEmpty()) {
            out.println(JsonUtil.successResponse(report));
        } else {
            out.println(JsonUtil.errorResponse("No quarterly report found"));
        }
    }

    /**
     * Get financial history (last N months)
     */
    private void getFinancialHistory(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        String monthsStr = request.getParameter("months");
        
        if (ticker == null || ticker.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        int months = 12; // Default 12 months
        if (monthsStr != null && !monthsStr.isEmpty()) {
            try {
                months = Integer.parseInt(monthsStr);
            } catch (NumberFormatException e) {
                out.println(JsonUtil.errorResponse("Invalid months parameter"));
                return;
            }
        }

        Map<String, Object> history = financialDAO.getFinancialHistory(ticker, months);
        out.println(JsonUtil.successResponse(history));
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        // Check admin role
        Object roleObj = request.getSession().getAttribute("role");
        if (roleObj == null || !("admin".equals(roleObj))) {
            out.println(JsonUtil.errorResponse("Admin access required"));
            return;
        }

        String action = request.getParameter("action");

        if ("addIndicators".equals(action)) {
            addFinancialIndicators(request, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Add financial indicators (admin only)
     */
    private void addFinancialIndicators(HttpServletRequest request, PrintWriter out) {
        try {
            String ticker = request.getParameter("ticker");
            double pe = Double.parseDouble(request.getParameter("pe"));
            double pb = Double.parseDouble(request.getParameter("pb"));
            double ps = Double.parseDouble(request.getParameter("ps"));
            double eps = Double.parseDouble(request.getParameter("eps"));
            double roe = Double.parseDouble(request.getParameter("roe"));
            double roa = Double.parseDouble(request.getParameter("roa"));

            if (financialDAO.addFinancialIndicator(ticker, pe, pb, ps, eps, roe, roa)) {
                out.println(JsonUtil.successResponse("Financial indicators added successfully"));
            } else {
                out.println(JsonUtil.errorResponse("Failed to add financial indicators"));
            }
        } catch (NumberFormatException e) {
            out.println(JsonUtil.errorResponse("Invalid parameter format"));
        }
    }
}
