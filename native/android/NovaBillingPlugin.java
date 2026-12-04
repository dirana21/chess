package com.chessnova.cards;

import com.android.billingclient.api.*;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Collections;
import java.util.function.Consumer;

@CapacitorPlugin(name = "NovaBilling")
public class NovaBillingPlugin extends Plugin {
    private static final String VIP = "chess_nova_remove_ads";
    private BillingClient client;
    private final List<Consumer<BillingResult>> waiting = new ArrayList<>();
    private PluginCall checkout;

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener((result, purchases) -> getActivity().runOnUiThread(() -> purchaseUpdated(result)))
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    @PluginMethod
    public void restore(PluginCall call) {
        withConnection(call, () -> getOwnership(ownership -> call.resolve(ownership)));
    }

    @PluginMethod
    public void getOffer(PluginCall call) {
        withConnection(call, () -> queryOffer((product, offer) -> {
            JSObject details = new JSObject();
            details.put("available", offer != null);
            if (offer != null) details.put("price", offer.getFormattedPrice());
            call.resolve(details);
        }));
    }

    @PluginMethod
    public void purchase(PluginCall call) {
        withConnection(call, () -> {
            if (checkout != null) {
                call.reject("Покупка уже открыта.");
                return;
            }
            checkout = call;
            queryOffer((product, offer) -> {
                if (offer == null) {
                    finishCheckout(status("unavailable"));
                    return;
                }
                BillingFlowParams.ProductDetailsParams.Builder item =
                    BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(product);
                if (offer.getOfferToken() != null && !offer.getOfferToken().isEmpty()) {
                    item.setOfferToken(offer.getOfferToken());
                }
                BillingResult launched = client.launchBillingFlow(getActivity(), BillingFlowParams.newBuilder()
                    .setProductDetailsParamsList(Collections.singletonList(item.build())).build());
                if (launched.getResponseCode() != BillingClient.BillingResponseCode.OK) purchaseUpdated(launched);
            });
        });
    }

    private interface OfferConsumer {
        void accept(ProductDetails product, ProductDetails.OneTimePurchaseOfferDetails offer);
    }

    private void queryOffer(OfferConsumer callback) {
        QueryProductDetailsParams.Product product = QueryProductDetailsParams.Product.newBuilder()
            .setProductId(VIP).setProductType(BillingClient.ProductType.INAPP).build();
        client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(Collections.singletonList(product)).build(),
            (result, details) -> getActivity().runOnUiThread(() -> {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    for (ProductDetails detail : details.getProductDetailsList()) {
                        if (!VIP.equals(detail.getProductId())) continue;
                        var offers = detail.getOneTimePurchaseOfferDetailsList();
                        if (offers != null && !offers.isEmpty()) {
                            callback.accept(detail, offers.get(0));
                            return;
                        }
                    }
                }
                callback.accept(null, null);
            }));
    }

    private void purchaseUpdated(BillingResult result) {
        int code = result.getResponseCode();
        if (code == BillingClient.BillingResponseCode.OK ||
            code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            getOwnership(ownership -> {
                finishCheckout(ownership);
                if ("purchased".equals(ownership.getString("status"))) notifyListeners("ownershipChanged", ownership);
            });
        } else {
            finishCheckout(status(code == BillingClient.BillingResponseCode.USER_CANCELED ? "cancelled" : "unavailable"));
        }
    }

    private void finishCheckout(JSObject result) {
        PluginCall pending = checkout;
        checkout = null;
        if (pending != null) pending.resolve(result);
    }

    private void getOwnership(Consumer<JSObject> callback) {
        client.queryPurchasesAsync(QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.INAPP).build(), (result, purchases) -> {
            if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                getActivity().runOnUiThread(() -> callback.accept(status("unavailable")));
                return;
            }
            boolean pending = false;
            for (Purchase purchase : purchases) {
                if (!purchase.getProducts().contains(VIP)) continue;
                if (purchase.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                    if (purchase.isAcknowledged()) {
                        getActivity().runOnUiThread(() -> callback.accept(status("purchased")));
                    } else {
                        client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder()
                            .setPurchaseToken(purchase.getPurchaseToken()).build(), acknowledged ->
                            getActivity().runOnUiThread(() -> callback.accept(status(
                                acknowledged.getResponseCode() == BillingClient.BillingResponseCode.OK
                                    ? "purchased" : "unavailable"))));
                    }
                    return;
                }
                pending |= purchase.getPurchaseState() == Purchase.PurchaseState.PENDING;
            }
            JSObject ownership = status(pending ? "pending" : "none");
            getActivity().runOnUiThread(() -> callback.accept(ownership));
        });
    }

    private void withConnection(PluginCall call, Runnable runnable) {
        getActivity().runOnUiThread(() -> {
            if (client.isReady()) {
                runnable.run();
                return;
            }
            waiting.add(result -> {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) runnable.run();
                else call.resolve(status("unavailable"));
            });
            if (waiting.size() > 1) return;
            client.startConnection(new BillingClientStateListener() {
                @Override
                public void onBillingSetupFinished(BillingResult result) {
                    getActivity().runOnUiThread(() -> {
                        var requests = new ArrayList<>(waiting);
                        waiting.clear();
                        for (Consumer<BillingResult> request : requests) request.accept(result);
                    });
                }

                @Override
                public void onBillingServiceDisconnected() {}
            });
        });
    }

    private JSObject status(String status) {
        JSObject result = new JSObject();
        result.put("status", status);
        return result;
    }

    @Override
    protected void handleOnDestroy() {
        if (client != null) client.endConnection();
    }
}
