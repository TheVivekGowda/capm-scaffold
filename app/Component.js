sap.ui.define(
  ["sap/ui/core/UIComponent", "sap/ui/model/json/JSONModel", "sap/ui/Device"],
  function (UIComponent, JSONModel, Device) {
    "use strict";

    return UIComponent.extend("com.test.products.Component", {
      metadata: {
        manifest: "json",
      },

      init: function () {
        // Call the base component's init function
        UIComponent.prototype.init.apply(this, arguments);

        // Create and set the global data model
        const oModel = new JSONModel({
          products: [],
          filteredProducts: [],
          categories: [],
          suppliers: [],
          selectedProduct: null,
          searchQuery: "",
          selectedCategory: "all",
          loading: false,
        });
        this.setModel(oModel);

        // Set the device model
        this.setModel(new JSONModel(Device), "device");

        // Enable routing
        this.getRouter().initialize();

        // Load initial data
        this._loadData();
      },

      _loadData: function () {
        const oModel = this.getModel();
        oModel.setProperty("/loading", true);

        Promise.all([
          fetch("/odata/v4/catalog/Products?$expand=category,supplier").then(
            (r) => r.json()
          ),
          fetch("/odata/v4/catalog/Categories").then((r) => r.json()),
          fetch("/odata/v4/catalog/Suppliers").then((r) => r.json()),
        ])
          .then(([productsData, categoriesData, suppliersData]) => {
            oModel.setProperty("/products", productsData.value);
            oModel.setProperty("/filteredProducts", productsData.value);
            oModel.setProperty("/categories", categoriesData.value);
            oModel.setProperty("/suppliers", suppliersData.value);
            oModel.setProperty("/loading", false);
          })
          .catch((error) => {
            console.error("Error loading data:", error);
            oModel.setProperty("/loading", false);
          });
      },
    });
  }
);
