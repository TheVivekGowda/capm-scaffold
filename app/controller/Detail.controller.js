sap.ui.define(
  ["sap/ui/core/mvc/Controller", "sap/ui/core/routing/History"],
  function (Controller, History) {
    "use strict";

    return Controller.extend("com.test.products.controller.Detail", {
      onInit: function () {
        const oRouter = this.getOwnerComponent().getRouter();
        oRouter
          .getRoute("detail")
          .attachPatternMatched(this._onObjectMatched, this);
      },

      _onObjectMatched: function (oEvent) {
        const sProductId = oEvent.getParameter("arguments").productId;
        const oModel = this.getView().getModel();
        const aProducts = oModel.getProperty("/products");

        const oProduct = aProducts.find((p) => p.ID === sProductId);

        if (oProduct) {
          oModel.setProperty("/selectedProduct", oProduct);
        }
      },

      onNavBack: function () {
        const oHistory = History.getInstance();
        const sPreviousHash = oHistory.getPreviousHash();

        if (sPreviousHash !== undefined) {
          window.history.go(-1);
        } else {
          const oRouter = this.getOwnerComponent().getRouter();
          oRouter.navTo("main", {}, true);
        }
      },

      onEdit: function () {
        sap.m.MessageToast.show("Edit product functionality");
      },

      onDelete: function () {
        sap.m.MessageBox.confirm(
          "Are you sure you want to delete this product?",
          {
            title: "Confirm Delete",
            onClose: function (oAction) {
              if (oAction === sap.m.MessageBox.Action.OK) {
                sap.m.MessageToast.show("Product deleted");
              }
            },
          }
        );
      },

      onMore: function () {
        sap.m.MessageToast.show("More actions");
      },

      onAddToCart: function () {
        sap.m.MessageToast.show("Added to cart");
      },

      onAddToFavorites: function () {
        sap.m.MessageToast.show("Added to favorites");
      },

      onShare: function () {
        sap.m.MessageToast.show("Share product");
      },

      onOrderNow: function () {
        sap.m.MessageToast.show("Processing order...");
      },

      onRequestQuote: function () {
        sap.m.MessageToast.show("Quote request sent");
      },

      onFullScreen: function () {
        const oObjectPageLayout = this.byId("objectPageLayout");
        oObjectPageLayout.setShowFooter(false);
        sap.m.MessageToast.show("Full screen mode");
      },

      onExitFullScreen: function () {
        sap.m.MessageToast.show("Exit full screen mode");
      },
    });
  }
);
