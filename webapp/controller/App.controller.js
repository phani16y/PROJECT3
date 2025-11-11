sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/MessageToast",
  "sap/ui/model/json/JSONModel"
], (BaseController,MessageToast,JSONModel) => {
  "use strict";

  return BaseController.extend("project3.controller.App", {
      onInit() {
        this._fetchUserData();
      },
      _fetchUserData: function()
      { 
        var that = this;
 // Step 1: Get current user info
      $.ajax({
        type: "GET",
        url: "/user-api/currentUser",
        success: function (userData) {

          // Step 2: Try to get roles/scopes (only works if app is bound to XSUAA)
          $.ajax({
            type: "GET",
            url: "/userinfo",
            success: function (rolesData) {
              var oCombinedData = {
                name: userData.displayName || userData.name,
                email: userData.email,
                id: userData.name,
                roles: rolesData.scope || []
              };
              var oModel = new JSONModel(oCombinedData);
              that.getOwnerComponent().setModel(oModel, "currentUser");
              console.log("User info with roles:", oCombinedData);
            },
            error: function () {
              // fallback: just use user info
              var oModel = new JSONModel(userData);
              that.getOwnerComponent().setModel(oModel, "currentUser");
              console.warn("Roles not available. Using only basic user info.");
            }
          });
        },
        error: function (jqXhr) {
          var msg = "Error fetching user info: " + jqXhr.statusText;
          MessageToast.show(msg);
        }
      });
    }
  });
});