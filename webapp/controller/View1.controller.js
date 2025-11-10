sap.ui.define([
	"sap/m/MessageToast",
	"sap/ui/core/mvc/Controller",
	"sap/ui/Device",
	"sap/ui/core/util/File",
	"sap/base/Log",
	"sap/ui/model/odata/v2/ODataModel"
], (MessageToast, Controller, Device,File,Log,ODataModel ) => {
    "use strict";

    return Controller.extend("project3.controller.View1", {
        onInit() {
			var oModel = new sap.ui.model.json.JSONModel();
			this._fileData = null; // store selected file data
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
			var sPath = "/http/PersistenQueue/Read1";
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
			var xurl =  this.getOwnerComponent().getManifestObject().resolveUri(sPath);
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