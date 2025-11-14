sap.ui.define([
    "sap/ui/core/UIComponent",
    "project3/model/models",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel"
], (UIComponent, models,MessageToast,JSONModel) => {
    "use strict";

    return UIComponent.extend("project3.Component", {
        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

        init() {
            // call the base component's init function
            UIComponent.prototype.init.apply(this, arguments);
            
            // create the user model
            // var oCuserModel = new JSONModel("user-api/currentUser");
            var oCuserModel = new JSONModel();
            oCuserModel.loadData("user-api/currentUser");
            this.setModel(oCuserModel, "currentUser");
            
            // set the device model
            this.setModel(models.createDeviceModel(), "device");
            // user info
            //this.getUserInfo();
            /*const url = this.getBaseURL() + "/user-api/currentUser";
            var oModel = new JSONModel();
            var mock = {
                firstname: "Dummy",
                lastname: "User",
                email: "dummy.user@com",
                name: "dummy.user@com",
                displayName: "Dummy User (dummy.user@com)"
            }; 

            oModel.loadData(url);
            oModel.dataLoaded()
            .then(()=>{
                //check if data has been loaded
                //for local testing, set mock data
                if (!oModel.getData().email) {
                    oModel.setData(mock);
                }
                this.setModel(oModel, "currentUser");
                console.log("user loaded component");
            })
            .catch(()=>{               
                oModel.setData(mock);
                this.setModel(oModel, "currentUser");
            });
            */
            // enable routing
            this.getRouter().initialize();
        },
        getUserInfo: function () {
        },      
        
        getBaseURL: function () {
            var appId = this.getManifestEntry("/sap.app/id");
            var appPath = appId.replaceAll(".", "/");
            var appModulePath = jQuery.sap.getModulePath(appPath);
            return appModulePath;
        }              

    });
});