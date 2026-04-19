package model;

import java.time.LocalDateTime;

public class TechnicalIndicator {
    private int indicatorId;
    private String ticker;
    private LocalDateTime recordedAt;
    private double ma20; // Moving Average 20 days
    private double rsi; // Relative Strength Index
    private double macd; // MACD line
    private double signalLine; // MACD Signal line
    private double volumeSpike;

    // Constructor
    public TechnicalIndicator() {}

    public TechnicalIndicator(String ticker, LocalDateTime recordedAt, double ma20, double rsi,
                             double macd, double signalLine, double volumeSpike) {
        this.ticker = ticker;
        this.recordedAt = recordedAt;
        this.ma20 = ma20;
        this.rsi = rsi;
        this.macd = macd;
        this.signalLine = signalLine;
        this.volumeSpike = volumeSpike;
    }

    // Getters & Setters
    public int getIndicatorId() {
        return indicatorId;
    }

    public void setIndicatorId(int indicatorId) {
        this.indicatorId = indicatorId;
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

    public double getMa20() {
        return ma20;
    }

    public void setMa20(double ma20) {
        this.ma20 = ma20;
    }

    public double getRsi() {
        return rsi;
    }

    public void setRsi(double rsi) {
        this.rsi = rsi;
    }

    public double getMacd() {
        return macd;
    }

    public void setMacd(double macd) {
        this.macd = macd;
    }

    public double getSignalLine() {
        return signalLine;
    }

    public void setSignalLine(double signalLine) {
        this.signalLine = signalLine;
    }

    public double getVolumeSpike() {
        return volumeSpike;
    }

    public void setVolumeSpike(double volumeSpike) {
        this.volumeSpike = volumeSpike;
    }

    @Override
    public String toString() {
        return "TechnicalIndicator{" +
                "indicatorId=" + indicatorId +
                ", ticker='" + ticker + '\'' +
                ", recordedAt=" + recordedAt +
                ", rsi=" + rsi +
                ", ma20=" + ma20 +
                ", macd=" + macd +
                '}';
    }
}
