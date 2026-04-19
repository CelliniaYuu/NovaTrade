package util;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;
import java.io.PrintWriter;

public class JsonUtil {
    private static final Gson gson = new GsonBuilder()
            .setPrettyPrinting()
            .create();

    /**
     * Convert object to JSON string
     */
    public static String toJson(Object obj) {
        return gson.toJson(obj);
    }

    /**
     * Parse JSON string to object
     */
    public static <T> T fromJson(String json, Class<T> classOfT) {
        return gson.fromJson(json, classOfT);
    }

    /**
     * Send JSON response to client
     */
    public static void sendJsonResponse(PrintWriter out, Object data) {
        out.println("Content-Type: application/json");
        out.println();
        out.println(toJson(data));
        out.flush();
    }

    /**
     * Format error response
     */
    public static String errorResponse(String message) {
        return String.format("{\"status\": \"error\", \"message\": \"%s\"}", message);
    }

    /**
     * Format success response
     */
    public static String successResponse(Object data) {
        return gson.toJson(new ApiResponse("success", data));
    }

    /**
     * Pretty print JSON
     */
    public static String prettyPrint(String json) {
        JsonElement je = JsonParser.parseString(json);
        return gson.toJson(je);
    }

    /**
     * API Response wrapper
     */
    static class ApiResponse {
        public String status;
        public Object data;

        public ApiResponse(String status, Object data) {
            this.status = status;
            this.data = data;
        }
    }
}
