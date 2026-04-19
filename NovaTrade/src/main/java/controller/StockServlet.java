package controller;

import dao.StockDAO;
import dao.StockPriceDAO;
import model.Stock;
import model.StockPrice;
import util.JsonUtil;
import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.*;

@WebServlet("/api/stock")
public class StockServlet extends HttpServlet {
    private StockDAO stockDAO = new StockDAO();
    private StockPriceDAO priceDAO = new StockPriceDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response) 
            throws ServletException, IOException {
        
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        String action = request.getParameter("action");
        
        if ("all".equals(action)) {
            getAllStocks(out);
        } else if ("detail".equals(action)) {
            getStockDetail(request, out);
        } else if ("history".equals(action)) {
            getPriceHistory(request, out);
        } else if ("industry".equals(action)) {
            getStocksByIndustry(request, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Get all stocks
     */
    private void getAllStocks(PrintWriter out) {
        List<Stock> stocks = stockDAO.getAllStocks();
        out.println(JsonUtil.successResponse(stocks));
    }

    /**
     * Get stock detail with latest price
     */
    private void getStockDetail(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        
        if (ticker == null || ticker.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        Stock stock = stockDAO.getStockByTicker(ticker);
        if (stock == null) {
            out.println(JsonUtil.errorResponse("Stock not found"));
            return;
        }

        StockPrice latestPrice = priceDAO.getLatestPrice(ticker);
        
        Map<String, Object> response = new HashMap<>();
        response.put("stock", stock);
        response.put("price", latestPrice);
        out.println(JsonUtil.successResponse(response));
    }

    /**
     * Get stock price history
     */
    private void getPriceHistory(HttpServletRequest request, PrintWriter out) {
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

        List<StockPrice> history = priceDAO.getPriceHistory(ticker, days);
        out.println(JsonUtil.successResponse(history));
    }

    /**
     * Get stocks by industry
     */
    private void getStocksByIndustry(HttpServletRequest request, PrintWriter out) {
        String industry = request.getParameter("industry");
        
        if (industry == null || industry.trim().isEmpty()) {
            out.println(JsonUtil.errorResponse("Industry is required"));
            return;
        }

        List<Stock> stocks = stockDAO.getStocksByIndustry(industry);
        out.println(JsonUtil.successResponse(stocks));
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
            addStock(request, out);
        } else if ("update".equals(action)) {
            updateStock(request, out);
        } else if ("delete".equals(action)) {
            deleteStock(request, out);
        } else {
            out.println(JsonUtil.errorResponse("Invalid action"));
        }
    }

    /**
     * Add a new stock (admin only)
     */
    private void addStock(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        String companyName = request.getParameter("companyName");
        String exchange = request.getParameter("exchange");
        String industry = request.getParameter("industry");
        String marketCapStr = request.getParameter("marketCap");

        if (ticker == null || companyName == null || exchange == null) {
            out.println(JsonUtil.errorResponse("Required fields missing"));
            return;
        }

        if (stockDAO.isStockExists(ticker)) {
            out.println(JsonUtil.errorResponse("Stock already exists"));
            return;
        }

        double marketCap = 0;
        if (marketCapStr != null && !marketCapStr.isEmpty()) {
            try {
                marketCap = Double.parseDouble(marketCapStr);
            } catch (NumberFormatException e) {
                out.println(JsonUtil.errorResponse("Invalid market cap"));
                return;
            }
        }

        Stock stock = new Stock(ticker, companyName, exchange, industry, marketCap);
        if (stockDAO.addStock(stock)) {
            out.println(JsonUtil.successResponse("Stock added successfully"));
        } else {
            out.println(JsonUtil.errorResponse("Failed to add stock"));
        }
    }

    /**
     * Update stock (admin only)
     */
    private void updateStock(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        String companyName = request.getParameter("companyName");
        String exchange = request.getParameter("exchange");
        String industry = request.getParameter("industry");
        String marketCapStr = request.getParameter("marketCap");

        if (ticker == null || !stockDAO.isStockExists(ticker)) {
            out.println(JsonUtil.errorResponse("Stock not found"));
            return;
        }

        double marketCap = 0;
        if (marketCapStr != null && !marketCapStr.isEmpty()) {
            try {
                marketCap = Double.parseDouble(marketCapStr);
            } catch (NumberFormatException e) {
                out.println(JsonUtil.errorResponse("Invalid market cap"));
                return;
            }
        }

        Stock stock = new Stock(ticker, companyName, exchange, industry, marketCap);
        if (stockDAO.updateStock(stock)) {
            out.println(JsonUtil.successResponse("Stock updated successfully"));
        } else {
            out.println(JsonUtil.errorResponse("Failed to update stock"));
        }
    }

    /**
     * Delete stock (admin only)
     */
    private void deleteStock(HttpServletRequest request, PrintWriter out) {
        String ticker = request.getParameter("ticker");
        
        if (ticker == null || ticker.isEmpty()) {
            out.println(JsonUtil.errorResponse("Ticker is required"));
            return;
        }

        if (stockDAO.deleteStock(ticker)) {
            out.println(JsonUtil.successResponse("Stock deleted successfully"));
        } else {
            out.println(JsonUtil.errorResponse("Failed to delete stock"));
        }
    }
}
