package model;

public class Stock {
    private String ticker;
    private String companyName;
    private String exchange; // HSX, HNX, UPCOM
    private String industry;
    private double marketCap;

    // Constructor
    public Stock() {}

    public Stock(String ticker, String companyName, String exchange, String industry, double marketCap) {
        this.ticker = ticker;
        this.companyName = companyName;
        this.exchange = exchange;
        this.industry = industry;
        this.marketCap = marketCap;
    }

    // Getters & Setters
    public String getTicker() {
        return ticker;
    }

    public void setTicker(String ticker) {
        this.ticker = ticker;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getExchange() {
        return exchange;
    }

    public void setExchange(String exchange) {
        this.exchange = exchange;
    }

    public String getIndustry() {
        return industry;
    }

    public void setIndustry(String industry) {
        this.industry = industry;
    }

    public double getMarketCap() {
        return marketCap;
    }

    public void setMarketCap(double marketCap) {
        this.marketCap = marketCap;
    }

    @Override
    public String toString() {
        return "Stock{" +
                "ticker='" + ticker + '\'' +
                ", companyName='" + companyName + '\'' +
                ", exchange='" + exchange + '\'' +
                ", industry='" + industry + '\'' +
                ", marketCap=" + marketCap +
                '}';
    }
}
