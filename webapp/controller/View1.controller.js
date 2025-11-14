sap.ui.define([
	"sap/m/MessageToast",
	"sap/ui/core/mvc/Controller",
	"sap/ui/Device",
	"sap/ui/core/util/File",
	"sap/base/Log",
	"sap/ui/model/odata/v2/ODataModel",
	"sap/ui/core/Fragment",
	"sap/m/ViewSettingsFilterItem",
	"sap/m/ViewSettingsItem",
	"sap/ui/model/Filter",
	"sap/ui/model/Sorter"
], (MessageToast, Controller, Device,File,Log,ODataModel, Fragment, ViewSettingsFilterItem, ViewSettingsItem, Filter, Sorter ) => {
    "use strict";

    return Controller.extend("project3.controller.View1", {
        onInit() {
            //user info
            debugger;
            console.log("user loaded View");
            var oUserModel = this.getOwnerComponent().getModel("currentUser");
            //check roles
            oUserModel.dataLoaded().then(() => {
             console.log("user loaded",oUserModel);   
             var oUserData = oUserModel.getData();   
             var aScopes = oUserModel.getProperty("/scopes") || [];
             //var oButton = this.byId("bupload");
             var bHasAdmin = aScopes.some(function(scope){
                 return scope.endsWith(".Admin");
                });
             // enable only if user has role
             this.byId("bupload").setEnabled(bHasAdmin);  
             this.byId("bLock").setEnabled(bHasAdmin);
             this.byId("bUlock").setEnabled(bHasAdmin);    
             this.byId("fileUploader").setEnabled(bHasAdmin); 
             }
            );	
          var oModel = new sap.ui.model.json.JSONModel();
			this._fileData = null; // store selected file data
			this._mDialogs = {};
        },
		// Opens View Settings Dialog on Filter page
handleOpenDialogSort: function() {
  this._openDialog("MainFilter", "sort", this._presetSettingsItems);
},
// Opens View Settings Dialog on Filter page
handleOpenDialogFilter: function() {
  this._openDialog("MainFilter", "filter", this._presetSettingsItems);
},
// Opens View Settings Dialog on Filter page
handleOpenDialogGroup: function() {
  this._openDialog("MainFilter", "group", this._presetSettingsItems);
},
_openDialog: function(sName, sPage, fInit) {
    let oView = this.getView(),
        oThis = this;
        debugger;
    // creates requested dialog if not yet created
    if (!this._mDialogs[sName]) {
        this._mDialogs[sName] = Fragment.load({
            id: oView.getId(),
            name: "project3.view." + sName,
            controller: this
        }).then(function(oDialog) {
            oView.addDependent(oDialog);
            if (fInit) {
                fInit(oDialog, oThis);
            }
            return oDialog;
        });
    }
    this._mDialogs[sName].then(function(oDialog) {
		debugger;
        oDialog.open(sPage); // opens the requested dialog page
    });
},
_presetSettingsItems: function(oDialog, oThis) {
    oThis._presetFiltersInit(oDialog, oThis);
    oThis._presetSortsInit(oDialog, oThis);
    oThis._presetGroupsInit(oDialog, oThis);
},
_presetFiltersInit: function(oDialog, oThis) {
        debugger;
	let oDialogParent = oDialog.getParent(),
        oModelData = oDialogParent.getController().getView().getModel("aribaModel").getData(),
        oTable = oDialogParent.byId("aribaTable"),
        oColumns = oTable.getColumns();
    // Loop every column of the table
    oColumns.forEach(column => {
        let columnId = column.getId().split("--")[2], // Get column ID (JSON Property)
            oColumnItems = oModelData.results.map(oItem => oItem[columnId]), // Use column ID as JSON property (Here's the magic !)
            oUniqueItems = oColumnItems.filter((value, index, array) => array.indexOf(value) === index), // Get all unique values for this column
            oUniqueFilterItems = oUniqueItems.map(oItem => new ViewSettingsItem({ // Convert unique values into ViewSettingsItem objects.
                text: oItem,
                key: columnId + "___" + "EQ___" + oItem // JSON property = Unique value
            }));
        // Set this values as selectable on the filter list
        oDialog.addFilterItem(new ViewSettingsFilterItem({
            key: columnId, // ID of the column && JSON property
            text: column.getAggregation("header").getProperty("text"), // Filter Name -> Column Text
            items: oUniqueFilterItems // Set of possible values of the filter
        }));
    })
},

_presetSortsInit: function(oDialog, oThis) {
    let oDialogParent = oDialog.getParent(),
        oTable = oDialogParent.byId("aribaTable"),
        oColumns = oTable.getColumns();
    // Loop every column of the table
    oColumns.forEach(column => {
        let columnId = column.getId().split("--")[2]; // Get column ID (JSON Property)
        oDialog.addSortItem(new ViewSettingsItem({ // Convert column ID into ViewSettingsItem objects.
            key: columnId, // Key -> JSON Property
            text: column.getAggregation("header").getProperty("text"),
        }));
    })
},
_presetGroupsInit: function(oDialog, oThis) {
    let oDialogParent = oDialog.getParent(),
        oTable = oDialogParent.byId("aribaTable"),
        oColumns = oTable.getColumns();

    this.mGroupFunctions = {};
    // Loop every column of the table
    oColumns.forEach(column => {
        let columnId = column.getId().split("--")[2]; // Get column ID (JSON Property)
        oDialog.addGroupItem(new ViewSettingsItem({ // Convert column ID into ViewSettingsItem objects.
            key: columnId, // ID of the column && JSON property
            text: column.getAggregation("header").getProperty("text") // Filter Name -> Column Text
        }));
        // Set group functions
        let groupFn = function(oContext) {
            var name = oContext.getProperty(columnId);
            return {
                key: name, // ID of the column && JSON property
                text: name // Filter Name -> Column Text
            };
        }
        this.mGroupFunctions[columnId] = {};
        this.mGroupFunctions[columnId] = groupFn;
    });
},
handleConfirm: function(oEvent) {
    let oTable = this.byId("aribaTable"),
        mParams = oEvent.getParameters(),
        oBinding = oTable.getBinding("items"),
        aFilters = [],
        sPath,
        bDescending,
        aSorters = [],
        vGroup,
        aGroups = [];
        debugger;
    // Filtering
    if (mParams.filterItems) {
        mParams.filterItems.forEach(function(oItem) {
            let aSplit = oItem.getKey().split("___"),
                sPath = aSplit[0],
                sOperator = aSplit[1],
                sValue1 = aSplit[2],
                sValue2 = aSplit[3],
                oFilter = new Filter(sPath, sOperator, sValue1, sValue2);
            aFilters.push(oFilter);
        });
        // apply filter settings
        oBinding.filter(aFilters);
        // update filter bar
        this.byId("FilterBar").setVisible(aFilters.length > 0);
        this.byId("FilterLabel").setText(mParams.filterString);
    }
    // Sorting
    if (mParams.sortItem) {
        sPath = mParams.sortItem.getKey();
        bDescending = mParams.sortDescending;
        aSorters.push(new Sorter(sPath, bDescending));
        // apply the selected sort and group settings
        oBinding.sort(aSorters);
    }
    // Grouping
    if (mParams.groupItem) {
        sPath = mParams.groupItem.getKey();
        bDescending = mParams.groupDescending;
        vGroup = this.mGroupFunctions[sPath];
        aGroups.push(new Sorter(sPath, bDescending, vGroup));
        // apply the selected group settings
        oBinding.sort(aGroups);
    } else if (this.groupReset) {
        oBinding.sort();
        this.groupReset = false;
    }
},
    	onPressNavToDetail: function () {
			this.getSplitAppObj().to(this.createId("detailDetail"));
		},

		onPressDetailBack: function () {
			this.getSplitAppObj().backDetail();
		},

		onPressMasterBack: function () {
			this.getSplitAppObj().backMaster();
		},

		onPressGoToMaster: function () {
			this.getSplitAppObj().toMaster(this.createId("master2"));
		},

		onListItemPress: function (oEvent) {
			var sToPageId = oEvent.getParameter("listItem").getCustomData()[0].getValue();

			this.getSplitAppObj().toDetail(this.createId(sToPageId));
			if (sToPageId === "detail3") {
            this.onDqueue();  // call the download function
			}
		},
		onDqueue:function (oEvent) {
			var sPath = "cpi/http/PersistenQueue/Read1";
			var xurl =  this.getOwnerComponent().getManifestObject().resolveUri(sPath);
			var that = this; // preserve context for success callback
			debugger;
			 $.ajax({
                    type: "POST",
                    url: xurl,
                    headers: {
                        "content-Type": "application/json"
                    },
					error:function (jqXhr, textStatus, errorThrown) {
                                     debugger;
                    var msg = 'Error:' + jqXhr.responseText;
                    MessageToast.show(msg);
					},
                    success: function (resultData) {
						debugger;
           // Step 1: Ensure JSON parsing
            var oJSON;
            try {
                // If resultData is already an object, keep it as is
                if (typeof resultData === "string") {
                    oJSON = JSON.parse(resultData);
                } else {
                    oJSON = resultData;
                }
            } catch (e) {
                MessageToast.show("Invalid JSON response from backend");
                console.error("JSON Parse Error:", e);
                return;
            }

            // Step 2: Convert JSON object to array for table binding
            var aFormattedData = Object.keys(oJSON).map(function (key) {
                return oJSON[key];
            });

            //  Step 3: Set JSON model to view
            var oModel = new sap.ui.model.json.JSONModel({ results: aFormattedData });
            that.getView().setModel(oModel, "aribaModel");   
			console.log("Data for SmartTable:", aFormattedData);
			console.log("Bound model:", that.getView().getModel("aribaModel").getData());             
		    }
					});
		 debugger;
		},

		onDownload:function (oEvent) {
			 var fName="Config"
             var fType= "text/plain";
			 var sPath = "/http/Data/Readconfig";
            var fContent ;// "test data" ; //data.Filecontent;
			//var xurl =  this.getOwnerComponent().getManifestObject().resolveUri(sPath);
            var xurl = "cpi/http/Data/Readconfig";
             //
                const myHeaders = new Headers();
                myHeaders.append("Content-Type", "application/json");

             /*     const requestOptions = {
                    method: 'POST',
                    headers: myHeaders,
                    redirect: 'follow'
                  };

                  // eslint-disable-next-line prefer-template
                   const sUrl = this.getOwnerComponent().getManifestObject()._oBaseUri._string + "cpi/http/Data/Readconfig";
                  fetch( sUrl , requestOptions).then( response => response.json() ).then( result => {

                    const oModel = new JSONModel({ item: result });
                    this.getView().setModel(oModel);
                  }).catch( err => ( Log.info(err))); */

                 //
			debugger;
			 $.ajax({
                    type: "POST",
                    url: xurl,
                    headers: {
                        "content-Type": "application/json"
                    },
					error:function (jqXhr, textStatus, errorThrown) {
                                     debugger;
                    var msg = 'Error:' + jqXhr.responseText;
                    MessageToast.show(msg);
					},
                    success: function (resultData) {
						debugger;
                        File.save(resultData, fName, "txt", fType);
                        alert("File saved successfully!");
                    }
					});
        
		 debugger;
		//sap.ui.core.util.File.save(fContent, fName, "txt", fType);	
		//File.save("Some content", "TestFile", "txt", "text/plain", "utf-8");
		//File.save(resultData, fName, "txt", fType);
		//MessageToast.show("File saved successfully!");
		},
		onPressModeBtn: function (oEvent) {
			var sSplitAppMode = oEvent.getSource().getSelectedButton().getCustomData()[0].getValue();

			this.getSplitAppObj().setMode(sSplitAppMode);
			MessageToast.show("Split Container mode is changed to: " + sSplitAppMode, { duration: 5000 });
		},

		getSplitAppObj: function () {
			var result = this.byId("SplitAppDemo");
			if (!result) {
				Log.info("SplitApp object can't be found");
			}
			return result;
		},
				handleUploadComplete: function(oEvent) {
			// Please note that the event response should be taken from the event parameters but for our test example, it is hardcoded.

			 var sResponse = "File upload complete. Status: 200",
				iHttpStatusCode = parseInt(/\d{3}/.exec(sResponse)[0]),
				sMessage;

			if (sResponse) {
				sMessage = iHttpStatusCode === 200 ? sResponse + " (Upload Success)" : sResponse + " (Upload Error)";
				MessageToast.show(sMessage);
			}
		},
		handleUploadPress: function() {
		
			//var oFileUploader = this.byId("fileUploader");
			 var oFileData = this._fileData;

            if (!oFileData) {
                MessageToast.show("Please select a file first.");
                return;
            }

            // Extract base64 part (after comma)
            var sBase64 = oFileData.RawContent.split(",")[1];

            // Prepare OData payload
            var oPayload = {
                FileName: oFileData.FileName,
                MimeType: oFileData.MimeType,
                Content: sBase64
            };

            // Call OData Create
            /*this._oModel.create("/FileSet", oPayload, {
                success: function (oData, response) {
                    MessageToast.show("File uploaded successfully via OData!");
                    console.log("OData response:", oData);
                },
                error: function (oError) {
                    MessageToast.show("Upload failed! Check console for details.");
                    console.error("Upload error:", oError);
                }
				
            });
            */
			/*if (!oFileUploader.getValue()) {
				MessageToast.show("Choose a file first");
				return;
			}
			oFileUploader.checkFileReadable().then(function() {
				oFileUploader.upload();
			}, function(error) {
				MessageToast.show("The file cannot be read. It may have changed.");
			}).then(function() {
				oFileUploader.clear(); 

			});
			*/
		},
		handleTypeMissmatch: function(oEvent) {
			var aFileTypes = oEvent.getSource().getFileType();
			aFileTypes.map(function(sType) {
				return "*." + sType;
			});
			MessageToast.show("The file type *." + oEvent.getParameter("fileType") +
									" is not supported. Choose one of the following types: " +
									aFileTypes.join(", "));
		},
		handleValueChange: function(oEvent) {
			var aFiles = oEvent.getParameter("files");
            if (!aFiles || aFiles.length === 0) {
                MessageToast.show("No file selected");
                return;
            }

            var oFile = aFiles[0];
            var oReader = new FileReader();
            var that = this;
			var error;

            oReader.onload = function (e) {
                var sContent = e.target.result;
                 // Step 1: Strip off the data URL prefix
                var sBase64 = sContent.split(",")[1];
                 // Step 2: Decode Base64 -> plain text
                var sDecoded = atob(sBase64);
                // Step 3: Try to parse as JSON
			  try {
                    // If it's JSON
                    var oJSON = JSON.parse(sDecoded);
                } catch (e) {
                    // If not JSON, just plain text
                    MessageToast.show("Data Should be in JSON format ");
					error = 'X';
                }
                
			// Optional: handle errors
            oReader.onerror = function () {
                MessageToast.show("Error reading file");
            };
             if (!error){
                // Store file details for upload
                that._fileData = {
                    FileName: oFile.name,
                    MimeType: oFile.type || "text/plain",
                    RawContent: sContent
                };
			}

                //MessageToast.show("File '" + oFile.name + "' read successfully!");
                //console.log("File content preview:", sContent.substring(0, 100));
            };
             if (!error){
            // Read file as Base64 to send safely over OData
            oReader.readAsDataURL(oFile);
			MessageToast.show("Press 'Upload File' to upload file '" +
									oEvent.getParameter("newValue") + "'");
			 }
			//}								
		}    
    });
});