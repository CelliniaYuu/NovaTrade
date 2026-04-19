package model;

import java.time.LocalDateTime;

public class StockPrice {
    private int priceId;
    private String ticker;
    private LocalDateTime recordedAt;
    private double openPrice;
    private double closePrice;
    private double highPrice;
    private double lowPrice;
    private long volume;
    private double priceChangePct;

    // Constructor
    public StockPrice() {}

    public StockPrice(String ticker, LocalDateTime recordedAt, double openPrice, double closePrice, 
                     double highPrice, double lowPrice, long volume, double priceChangePct) {
        this.ticker = ticker;
        this.recordedAt = recordedAt;
        this.openPrice = openPrice;
        this.closePrice = closePrice;
        this.highPrice = highPrice;
        this.lowPrice = lowPrice;
        this.volume = volume;
        this.priceChangePct = priceChangePct;
    }

    // Getters & Setters
    public int getPriceId() {
        return priceId;
    }

    public void setPriceId(int priceId) {
        this.priceId = priceId;
    }

    public String getTicker() {
        return ticker;
    }

    public void setTicker(String ticker) {
        this.ticker = ticker;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }

    public double getOpenPrice() {
        return openPrice;
    }

    public void setOpenPrice(double openPrice) {
        this.openPrice = openPrice;
    }

    public double getClosePrice() {
        return closePrice;
    }

    public void setClosePrice(double closePrice) {
        this.closePrice = closePrice;
    }

    public double getHighPrice() {
        return highPrice;
    }

    public void setHighPrice(double highPrice) {
        this.highPrice = highPrice;
    }

    public double getLowPrice() {
        return lowPrice;
    }

    public void setLowPrice(double lowPrice) {
        this.lowPrice = lowPrice;
    }

    public long getVolume() {
        return volume;
    }

    public void setVolume(long volume) {
        this.volume = volume;
    }

    public double getPriceChangePct() {
        return priceChangePct;
    }

    public void setPriceChangePct(double priceChangePct) {
        this.priceChangePct = priceChangePct;
    }

    @Override
    public String toString() {
        return "StockPrice{" +
                "priceId=" + priceId +
                ", ticker='" + ticker + '\'' +
                ", recordedAt=" + recordedAt +
                ", closePrice=" + closePrice +
                ", priceChangePct=" + priceChangePct +
                '}';
    }
}
