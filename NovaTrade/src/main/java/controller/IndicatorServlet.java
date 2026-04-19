package controller;

import dao.IndicatorDAO;
import model.TechnicalIndicator;
import util.JsonUtil;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.*;

@WebServlet("/api/indicator")
public class IndicatorServlet extends HttpServlet {
    private IndicatorDAO indicatorDAO = new IndicatorDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        String action = request.getParameter("action");
        
        if ("latest".equals(action)) {
            getLatestIndicator(request, out);
        } else if ("history".equals(action)) {
            getIndicatorHistory(request, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Get latest technical indicator for a stock
     */
    private void getLatestIndicator(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        
        if (ticker == null || ticker.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        TechnicalIndicator indicator = indicatorDAO.getLatestIndicator(ticker);
        if (indicator != null) {
            out.println(JsonUtil.successResponse(indicator));
        } else {
            out.println(JsonUtil.errorResponse("No indicator data found"));
        }
    }

    /**
     * Get indicator history (last N days)
     */
    private void getIndicatorHistory(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        String daysStr = request.getParameter("days");
        
        if (ticker == null || ticker.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        int days = 30; // Default 30 days
        if (daysStr != null && !daysStr.isEmpty()) {
            try {
                days = Integer.parseInt(daysStr);
            } catch (NumberFormatException e) {
                out.println(JsonUtil.errorResponse("Invalid days parameter"));
                return;
            }
        }

        List<TechnicalIndicator> history = indicatorDAO.getIndicatorHistory(ticker, days);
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

        if ("add".equals(action)) {
            addIndicator(request, out);
        } else if ("update".equals(action)) {
            updateIndicator(request, out);
        } else if ("delete".equals(action)) {
            deleteIndicator(request, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Add a new indicator (admin only)
     */
    private void addIndicator(HttpServletRequest request, PrintWriter out) {
        try {
            String ticker = request.getParameter("ticker");
            double ma20 = Double.parseDouble(request.getParameter("ma20"));
            double rsi = Double.parseDouble(request.getParameter("rsi"));
            double macd = Double.parseDouble(request.getParameter("macd"));
            double signalLine = Double.parseDouble(request.getParameter("signalLine"));
            double volumeSpike = Double.parseDouble(request.getParameter("volumeSpike"));

            TechnicalIndicator indicator = new TechnicalIndicator(ticker, java.time.LocalDateTime.now(), 
                                                                  ma20, rsi, macd, signalLine, volumeSpike);
            
            if (indicatorDAO.addIndicator(indicator)) {
                out.println(JsonUtil.successResponse("Indicator added successfully"));
            } else {
                out.println(JsonUtil.errorResponse("Failed to add indicator"));
            }
        } catch (NumberFormatException e) {
            out.println(JsonUtil.errorResponse("Invalid parameter format"));
        }
    }

    /**
     * Update indicator (admin only)
     */
    private void updateIndicator(HttpServletRequest request, PrintWriter out) {
        try {
            int indicatorId = Integer.parseInt(request.getParameter("indicatorId"));
            double ma20 = Double.parseDouble(request.getParameter("ma20"));
            double rsi = Double.parseDouble(request.getParameter("rsi"));
            double macd = Double.parseDouble(request.getParameter("macd"));
            double signalLine = Double.parseDouble(request.getParameter("signalLine"));
            double volumeSpike = Double.parseDouble(request.getParameter("volumeSpike"));

            TechnicalIndicator indicator = new TechnicalIndicator();
            indicator.setIndicatorId(indicatorId);
            indicator.setMa20(ma20);
            indicator.setRsi(rsi);
            indicator.setMacd(macd);
            indicator.setSignalLine(signalLine);
            indicator.setVolumeSpike(volumeSpike);

            if (indicatorDAO.updateIndicator(indicator)) {
                out.println(JsonUtil.successResponse("Indicator updated successfully"));
            } else {
                out.println(JsonUtil.errorResponse("Failed to update indicator"));
            }
        } catch (NumberFormatException e) {
            out.println(JsonUtil.errorResponse("Invalid parameter format"));
        }
    }

    /**
     * Delete indicator (admin only)
     */
    private void deleteIndicator(HttpServletRequest request, PrintWriter out) {
        try {
            int indicatorId = Integer.parseInt(request.getParameter("indicatorId"));
            
            if (indicatorDAO.deleteIndicator(indicatorId)) {
                out.println(JsonUtil.successResponse("Indicator deleted successfully"));
            } else {
                out.println(JsonUtil.errorResponse("Failed to delete indicator"));
            }
        } catch (NumberFormatException e) {
            out.println(JsonUtil.errorResponse("Invalid indicator ID"));
        }
    }
}
