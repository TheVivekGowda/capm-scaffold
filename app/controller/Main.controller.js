sap.ui.define(
  ["sap/ui/core/mvc/Controller", "sap/ui/core/routing/History", "sap/m/Button"],
  function (Controller, History, Button) {
    "use strict";

    return Controller.extend("com.test.products.controller.Main", {
      onInit: function () {
        // Wait for model to be set and then setup category buttons
        const oModel = this.getOwnerComponent().getModel();
        if (oModel) {
          oModel.attachPropertyChange(this._onModelChange, this);
        }
      },

      _onModelChange: function (oEvent) {
        if (oEvent.getParameter("path") === "/categories") {
          const aCategories = oEvent.getParameter("value");
          if (aCategories && aCategories.length > 0) {
            this._setupCategoryButtons();
          }
        }
      },

      _setupCategoryButtons: function () {
        const oCategoryBox = this.byId("categoryButtons");
        if (!oCategoryBox || oCategoryBox.getItems().length > 0) return;

        // Add "All Products" button first
        const oAllButton = new Button({
          text: "All Products",
          type: "Emphasized",
          press: this.onCategoryFilter.bind(this),
        });
        oAllButton.data("categoryId", "all");
        oAllButton.addStyleClass("sapUiTinyMarginEnd sapUiTinyMarginBottom");
        oCategoryBox.addItem(oAllButton);

        // Add category buttons
        const aCategories = this.getView().getModel().getProperty("/categories");
        
        aCategories.forEach((oCategory) => {
          const oButton = new Button({
            text: oCategory.name,
            type: "Transparent",
            press: this.onCategoryFilter.bind(this)
          });
          oButton.data("categoryId", oCategory.ID);
          oButton.addStyleClass("sapUiTinyMarginEnd sapUiTinyMarginBottom");
          oCategoryBox.addItem(oButton);
        });
      },

      onSearch: function (oEvent) {
        const sQuery =
          oEvent.getParameter("query") || oEvent.getParameter("newValue") || "";
        this._filterProducts();
      },

      onCategoryFilter: function (oEvent) {
        const sSelectedCategory = oEvent.getSource().data("categoryId");
        
        // Update button styles
        const oToolbar = this.byId("categoryButtons").getParent();
        const aCategoryButtons = this.byId("categoryButtons").getItems();
        const oAllButton = oToolbar.getContent()[0];
        
        // Reset all buttons
        oAllButton.setType("Transparent");
        aCategoryButtons.forEach(btn => btn.setType("Transparent"));
        
        // Highlight selected button
        if (sSelectedCategory === "all") {
          oAllButton.setType("Emphasized");
        } else {
          oEvent.getSource().setType("Emphasized");
        }
        
        this.getView().getModel().setProperty("/selectedCategory", sSelectedCategory);
        this._filterProducts();
      },

      _filterProducts: function () {
        const oModel = this.getView().getModel();
        const sQuery = this.byId("searchField").getValue() || "";
        const sSelectedCategory = oModel.getProperty("/selectedCategory") || "all";
        const aProducts = oModel.getProperty("/products");

        let aFiltered = aProducts;

        // Apply category filter
        if (sSelectedCategory && sSelectedCategory !== "all") {
          aFiltered = aFiltered.filter(
            (product) => product.category_ID === sSelectedCategory
          );
        }

        // Apply search filter
        if (sQuery) {
          aFiltered = aFiltered.filter((product) => {
            return (
              product.name.toLowerCase().includes(sQuery.toLowerCase()) ||
              (product.description &&
                product.description
                  .toLowerCase()
                  .includes(sQuery.toLowerCase()))
            );
          });
        }

        oModel.setProperty("/filteredProducts", aFiltered);
      },

      onCategorySelect: function (oEvent) {
        this.onSearch({
          getParameter: () => this.byId("searchField").getValue(),
        });
      },

      onProductSelect: function (oEvent) {
        const oItem = oEvent.getParameter("listItem");
        const oContext = oItem.getBindingContext();
        const sProductId = oContext.getProperty("ID");

        this.getOwnerComponent().getRouter().navTo("detail", {
          productId: sProductId,
        });
      },
    });
  }
);
