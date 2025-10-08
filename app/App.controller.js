sap.ui.define(
  ["sap/ui/core/mvc/Controller", "sap/ui/model/json/JSONModel"],
  function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("com.test.products.controller.App", {
      onInit: function () {
        // Initialize models
        this._initializeModels();

        // Load data
        this._loadData();
      },

      _initializeModels: function () {
        // Create models for data
        const oProductsModel = new JSONModel();
        const oCategoriesModel = new JSONModel();
        const oSuppliersModel = new JSONModel();
        const oFilteredProductsModel = new JSONModel();

        this.getView().setModel(oProductsModel, "products");
        this.getView().setModel(oCategoriesModel, "categories");
        this.getView().setModel(oSuppliersModel, "suppliers");
        this.getView().setModel(oFilteredProductsModel, "filteredProducts");
      },

      _loadData: function () {
        this._showLoading();

        Promise.all([
          fetch("/odata/v4/catalog/Products?$expand=category,supplier").then(
            (r) => r.json()
          ),
          fetch("/odata/v4/catalog/Categories").then((r) => r.json()),
          fetch("/odata/v4/catalog/Suppliers").then((r) => r.json()),
        ])
          .then(([productsData, categoriesData, suppliersData]) => {
            this.getView().getModel("products").setData(productsData.value);
            this.getView().getModel("categories").setData(categoriesData.value);
            this.getView().getModel("suppliers").setData(suppliersData.value);

            this._setupFilters();
            this._displayProducts(productsData.value);
          })
          .catch((error) => {
            console.error("Error loading data:", error);
            this._showError("Error loading data. Please try again.");
          });
      },

      _setupFilters: function () {
        const oCategories = this.getView().getModel("categories").getData();
        const oFiltersContainer = this.byId("filtersContainer");

        // Clear existing filters
        oFiltersContainer.destroyItems();

        // Add "All Products" filter
        const oAllFilter = new sap.m.Button({
          text: "All Products",
          type: "Transparent",
          press: this._onFilterPress.bind(this, "all"),
          class: "filter-chip active",
        });
        oFiltersContainer.addItem(oAllFilter);

        // Add category filters
        oCategories.forEach((category) => {
          const oFilter = new sap.m.Button({
            text: category.name,
            type: "Transparent",
            press: this._onFilterPress.bind(this, category.ID),
            class: "filter-chip",
          });
          oFiltersContainer.addItem(oFilter);
        });
      },

      _onFilterPress: function (categoryId) {
        // Update filter button states
        const oFiltersContainer = this.byId("filtersContainer");
        oFiltersContainer.getItems().forEach((item, index) => {
          item.removeStyleClass("active");
          if (index === 0 && categoryId === "all") {
            item.addStyleClass("active");
          } else if (index > 0) {
            const category = this.getView().getModel("categories").getData()[
              index - 1
            ];
            if (category && category.ID === categoryId) {
              item.addStyleClass("active");
            }
          }
        });

        // Filter products
        const oProducts = this.getView().getModel("products").getData();
        let filteredProducts;

        if (categoryId === "all") {
          filteredProducts = oProducts;
        } else {
          filteredProducts = oProducts.filter(
            (product) => product.category_ID === categoryId
          );
        }

        this.getView().getModel("filteredProducts").setData(filteredProducts);
        this._displayProducts(filteredProducts);
      },

      onSearch: function (oEvent) {
        const searchTerm =
          oEvent.getParameter("query") || oEvent.getParameter("newValue") || "";
        const oFilteredProducts = this.getView()
          .getModel("filteredProducts")
          .getData();

        const searchResults = oFilteredProducts.filter(
          (product) =>
            product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product.description
              .toLowerCase()
              .includes(searchTerm.toLowerCase()) ||
            (product.category &&
              product.category.name
                .toLowerCase()
                .includes(searchTerm.toLowerCase())) ||
            (product.supplier &&
              product.supplier.name
                .toLowerCase()
                .includes(searchTerm.toLowerCase()))
        );

        this._displayProducts(searchResults);
      },

      _displayProducts: function (products) {
        const oContainer = this.byId("productsList");
        oContainer.destroyItems();

        if (products.length === 0) {
          oContainer.addItem(
            new sap.m.MessageStrip({
              text: "No products found matching your criteria.",
              type: "Information",
              showIcon: true,
            })
          );
          return;
        }

        // Create the list container
        const oListContainer = new sap.m.Panel({
          content: new sap.m.VBox({
            items: [],
            class: "product-list",
          }),
        });

        products.forEach((product) => {
          const stockStatus = this._getStockStatus(product.stock);

          const oListItem = new sap.m.Panel({
            content: new sap.m.HBox({
              items: [
                // Main product info (minimal)
                new sap.m.VBox({
                  items: [
                    new sap.m.Text({
                      text: product.name,
                      class: "product-title",
                    }),
                    new sap.m.Text({
                      text: product.category
                        ? product.category.name
                        : "No Category",
                      class: "product-category",
                    }),
                  ],
                  class: "product-main-info",
                }),
                // Side info (minimal)
                new sap.m.VBox({
                  items: [
                    new sap.m.Text({
                      text: `$${product.price}`,
                      class: "product-price",
                    }),
                    new sap.m.Text({
                      text: stockStatus.text,
                      class: `stock-status ${stockStatus.class}`,
                    }),
                    new sap.m.Text({
                      text: `${product.stock} units`,
                      class: "product-stock",
                    }),
                  ],
                  class: "product-side-info",
                }),
              ],
              justifyContent: "SpaceBetween",
            }),
            class: "product-item",
            press: this._onProductPress.bind(this, product),
          });

          oListContainer.getContent().addItem(oListItem);
        });

        oContainer.addItem(oListContainer);
      },

      _getStockStatus: function (stock) {
        if (stock < 10) {
          return { class: "stock-low", text: "Low Stock" };
        } else if (stock < 50) {
          return { class: "stock-medium", text: "Limited Stock" };
        } else {
          return { class: "stock-high", text: "In Stock" };
        }
      },

      _onProductPress: function (product) {
        // Navigate to detail page
        const oRouter = this.getOwnerComponent().getRouter();
        oRouter.navTo("RouteDetail", {
          productId: product.ID,
        });
      },

      _showLoading: function () {
        const oContainer = this.byId("productsList");
        oContainer.destroyItems();
        oContainer.addItem(
          new sap.m.Text({
            text: "Loading products...",
            class: "loading-spinner",
          })
        );
      },

      _showError: function (message) {
        const oContainer = this.byId("productsList");
        oContainer.destroyItems();
        oContainer.addItem(
          new sap.m.MessageStrip({
            text: message,
            type: "Error",
            showIcon: true,
            class: "error-message",
          })
        );
      },
    });
  }
);
