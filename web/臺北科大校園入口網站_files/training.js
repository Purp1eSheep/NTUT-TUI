//====教育訓練====
//====取得radio選取值====
function findSelection(field) {
	var radioObj = document.getElementsByName(field);
	var sizes = radioObj.length;
	//alert(sizes);
	for (i = 0; i < sizes; i++) {
		if (radioObj[i].checked == true) {
			return radioObj[i].value;
		}
	}
}
//====共用的標準檔案上傳====
function fileUploadChk() {
	/*var filename = document.getElementsByName("filename[]");
	var count = 0;
	var repeat = false;
	for(var i=0; i<filename.length; i++){
		if(filename[i].value == ""){
			count ++;
		}else{
			for(var j=i+1; j<filename.length; j++){
				if(filename[i].value == filename[j].value){
					repeat = true;
					break;
				}
			}
		}
	}
	if(count == filename.length){
		alert("尚未選擇任何檔案，請選擇檔案上傳。");
		return false;
	}else if(repeat){
		alert("上傳檔案的檔名重複。");
		return false;
	}else{
		return true;
	}*/
	return true;
}
function fileUploadChkVideo() {
	var filename = document.getElementsByName("filename[]");
	var count = 0;
	var repeat = false;
	var videoArr = [ 'mov', 'mpeg4', 'mp4', 'avi', 'wmv', 'mpegps', 'flv', '3gpp', 'webm', 'dnxhr', 'prores', 'cineform', 'hevc' ];
	var isRightFormat = false;
	for (var i = 0; i < filename.length; i++) {
		if (filename[i].value == "") {
			count++;
		} else {
			var ptr1 = filename[i].value.indexOf(".") + 1;
			var ext = filename[i].value.substring(ptr1).toLowerCase();
			console.log("ext:" + ext);
			if (videoArr.indexOf(ext) != -1){
				isRightFormat = true;
				console.log("isRightFormat:" + isRightFormat);
			}
		}
	}
	if (count == filename.length) {
		alert("尚未選擇任何檔案，請選擇檔案上傳。");
		return false;
	} else if (!isRightFormat) {
		alert("不支援的檔案格式，請重新選擇。\n(支援：mov,mpeg4,mp4,avi,wmv,mpegps,flv,3gpp,webm,dnxhr,prores,cineform,hevc)");
		return false;
	} else {
		return true;
	}
	return true;
}
//====檔案刪除====
function eipImagesDelete_training(realName, fileName, filePath, divId) {
	/*var theDiv = document.getElementById(divId).childNodes;
	for(var j=0; j<theDiv.length; j++){
		var obj = theDiv[j];
		obj.
	}*/
	//var fileImages1 = document.getElementById(divId).childNodes.getElementsByTagName("fileImages");
	/*var theDiv = document.getElementById(divId);
	var theInputObj = theDiv.getElementsByTagName("input");
	for(var j=0; j<theInputObj.elements.length; j++){
		var obj = theInputObj.elements[i].value;
	}*/
 
	var fileImages = document.getElementsByName("fileImages");
	var realImages = document.getElementsByName("realImages");
	var theDelImages = document.getElementsByName("delImages");
	var htmlTemp = "";
	for (var i = 0; i < fileImages.length; i++) {
		if (realName != realImages[i].value) {
			htmlTemp += "<a href=\"javascript:eipFileDownload('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "')\">" + fileImages[i].value + "</a> ";
			htmlTemp += "<a href=\"javascript:eipImagesDelete_training('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "','" + divId + "')\" title=\"刪除「" + fileImages[i].value + "」\"><img src='images/close.jpg'></a><br>";
			//htmlTemp += "<a href=\"javascript:eipImagesDelete_training('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "','" + divId + "')\" title=\"刪除「${file.name}」\"><img src=\"images/close.jpg\"></a><br>";
			htmlTemp += "<input type='hidden' name='fileImages' value='" + fileImages[i].value + "'>";
			htmlTemp += "<input type='hidden' name='realImages' value='" + realImages[i].value + "'>";
		} else {
			for (var j = 0; j < theDelImages.length; j++) {
				htmlTemp += "<input type='hidden' name='delImages' value='" + theDelImages[j].value + "'>"
			}
			htmlTemp += "<input type='hidden' name='delImages' value='" + realImages[i].value + "'>";
		}
	}
	//document.getElementById(divId).innerHTML = htmlTemp;
	//IE 不適用上面用法, candice 20140603 改下方用法
	var container = document.getElementById(divId);
	var cNode = container.cloneNode(false);
	cNode.innerHTML = htmlTemp;
	container.parentNode.replaceChild(cNode, container);
	if (divId.startsWith("divTrainingMaterialAuth")) {
		var ptr = divId.indexOf("_") + 1;
		var lessonId = divId.substr(ptr);
		dojo.xhrPost({
			url : "trainingMaterialAuthFileDel.do",
			content : {
				lessonId : lessonId,
				realName : realName
			},
			load : function(response, ioArgs) {
				alert(response);
			}
		});
	}
//各系統自行在form submit至後端時，以String delImages[] = request.getParameterValues("delImages");取得該刪除的檔案名稱後，再執行相關動作 ex:刪實際檔案、刪db record....等。 
}
//====檔案刪除For特定名稱====
function eipImagesDelete_trainingForSpecific(realName, fileName, filePath, divId, fileImgName, realImgName, delImgName) {
	/*var theDiv = document.getElementById(divId).childNodes;
	for(var j=0; j<theDiv.length; j++){
		var obj = theDiv[j];
		obj.
	}*/
	//var fileImages1 = document.getElementById(divId).childNodes.getElementsByTagName("fileImages");
	/*var theDiv = document.getElementById(divId);
	var theInputObj = theDiv.getElementsByTagName("input");
	for(var j=0; j<theInputObj.elements.length; j++){
		var obj = theInputObj.elements[i].value;
	}*/

	var fileImages = document.getElementsByName(fileImgName);
	var realImages = document.getElementsByName(realImgName);
	var theDelImages = document.getElementsByName(delImgName);
	var htmlTemp = "";
	for (var i = 0; i < fileImages.length; i++) {
		if (realName != realImages[i].value) {
			htmlTemp += "<a href=\"javascript:eipFileDownload('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "')\">" + fileImages[i].value + "</a> ";
			htmlTemp += "<a href=\"javascript:eipImagesDelete_trainingForSpecific('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "','" + divId + "','" + fileImgName + "','" + realImgName + "','" + delImgName + "')\" title=\"刪除「" + fileImages[i].value + "」\"><img src='images/close.jpg'></a><br>";
			htmlTemp += "<input type='hidden' name='" + fileImgName + "' value='" + fileImages[i].value + "'>";
			htmlTemp += "<input type='hidden' name='" + realImgName + "' value='" + realImages[i].value + "'>";
		} else {
			for (var j = 0; j < theDelImages.length; j++) {
				htmlTemp += "<input type='hidden' name='" + delImgName + "' value='" + theDelImages[j].value + "'>"
			}
			htmlTemp += "<input type='hidden' name='" + delImgName + "' value='" + realImages[i].value + "'>";
		}
	}
	//document.getElementById(divId).innerHTML = htmlTemp;
	//IE 不適用上面用法, candice 20140603 改下方用法
	var container = document.getElementById(divId);
	var cNode = container.cloneNode(false);
	cNode.innerHTML = htmlTemp;
	container.parentNode.replaceChild(cNode, container);
//各系統自行在form submit至後端時，以String delImages[] = request.getParameterValues("delImages");取得該刪除的檔案名稱後，再執行相關動作 ex:刪實際檔案、刪db record....等。 
}
//====授權書檔案刪除====
function eipImagesDelete_trainingAuth(realName, fileName, filePath, divId) {
	var ptr = divId.indexOf("_") + 1;
	var lessonId = divId.substr(ptr);

	var fileImages = document.getElementsByName("fileImages_" + lessonId);
	var realImages = document.getElementsByName("realImages_" + lessonId);
	var theDelImages = document.getElementsByName("delImages_" + lessonId);
	var htmlTemp = "";
	if (fileImages.length == 1) {
		//刪最後一筆，要出現未上傳
		var noUploadDivId = "divTrainingNoMaterial_" + lessonId;
		var divTrainingNoMaterial = document.getElementById(noUploadDivId);
		var videoAuth = document.getElementById("videoAuth1_" + lessonId).value;
		var materialAuth = document.getElementById("materialAuth1_" + lessonId).value;
		if (divTrainingNoMaterial != null && (materialAuth == 1 || videoAuth == 1))
			divTrainingNoMaterial.style.display = "block";
	}
	for (var i = 0; i < fileImages.length; i++) {
		if (realName != realImages[i].value) {
			htmlTemp += "<a href=\"javascript:eipFileDownload('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "')\">" + fileImages[i].value + "</a> ";
			//htmlTemp += "<a href=\"javascript:eipImagesDelete_training('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "','" + divId + "')\" title=\"刪除「" + fileImages[i].value + "」\"><img src='images/close.jpg'></a><br>";
			htmlTemp += "<a href=\"javascript:eipImagesDelete_trainingAuth('" + realImages[i].value + "','" + fileImages[i].value + "','" + filePath + "','" + divId + "')\" class='eipDropIcon eipIcon' style='float:right;' title=\"刪除「" + fileImages[i].value + "」\"></a><br>";
			htmlTemp += "<input type='hidden' name='fileImages_" + lessonId + "' value='" + fileImages[i].value + "'>";
			htmlTemp += "<input type='hidden' name='realImages_" + lessonId + "' value='" + realImages[i].value + "'>";
		} else {
			for (var j = 0; j < theDelImages.length; j++) {
				htmlTemp += "<input type='hidden' name='delImages_" + lessonId + "' value='" + theDelImages[j].value + "'>"
			}
			htmlTemp += "<input type='hidden' name='delImages_" + lessonId + "' value='" + realImages[i].value + "'>";
		}
	}
	//document.getElementById(divId).innerHTML = htmlTemp;
	//IE 不適用上面用法, candice 20140603 改下方用法
	var container = document.getElementById(divId);
	var cNode = container.cloneNode(false);
	cNode.innerHTML = htmlTemp;
	container.parentNode.replaceChild(cNode, container);
	//if(divId.startsWith("divTrainingMaterialAuth")){
	dojo.xhrPost({
		url : "trainingMaterialAuthFileDel.do",
		content : {
			lessonId : lessonId,
			realName : realName
		},
		load : function(response, ioArgs) {
			alert(response);
		}
	});
//}
//各系統自行在form submit至後端時，以String delImages[] = request.getParameterValues("delImages");取得該刪除的檔案名稱後，再執行相關動作 ex:刪實際檔案、刪db record....等。 
}
function displaySwitch(id) {
	var dom = document.getElementById(id);
	if (dom.style.display == "none") {
		dom.style.display = "";
	} else {
		dom.style.display = "none";
	}
}
function trainingMenu() {
	dojoAjaxHref("trainingMenu.do", "divTrainingLeft");
}
function trainingInit() {
	dojoAjaxHref("trainingInit.do");
}
function changTabSelect(tabMainId, tabChildId) {
	var tabMainObj = dijit.byId(tabMainId);
	var tabChildObj = dijit.byId(tabChildId);
	tabMainObj.selectChild(tabChildObj);
}
function trainingSearch(userRole) {
	dojoAjaxHref("trainingClassSearch.do?crtUserRole=" + userRole, "divTrainingInitTop");
}
//====我的報名====
function trainingApplyList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingApplyList.do", "divTrainingInitBottom");
}
function trainingApplyListPage(pageNo) {
	dojoAjaxHref("trainingApplyList.do?page=" + pageNo, "divTrainingInitBottom");
}
//====我的報名-請假單下載====
function trainingAbsentForm(tcId) {
	nbgDialogPopup("trainingAbsentForm.do?tcId=" + tcId, "請假辦法");
}
//====我的報名 - 請假申請====
function trainingLeaveForm4User(tcbId, tarId, tlId, leaveSrc, fromPage, upperFromPage) {
	var param = "tcbId=" + tcbId + "&tarId=" + tarId + "&tlId=" + tlId + "&leaveSrc=" + leaveSrc + "&fromPage=" + fromPage + "&upperFromPage=" + upperFromPage;
	nbgDialogPopup("trainingLeaveForm.do?" + param, "學員請假申請");
}

//====我的報名-取消報名====
function trainingCancelApply(tarId, studentName, className) {
	var conStr = "確定取消「" + studentName + "」，報名「" + className + "」課程？";
	if (confirm(conStr)) {
		dojo.xhrPost({
			url : "trainingCancelApply.do",
			content : {
				tarId : tarId
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				if (!response.success)
					alert("儲存失敗，請聯絡系統管理者。");
				trainingApplyList();
			}
		});
	}
}
//====出勤管理-管理者取消報名====
function trainingCancelApplyMgr2(tarId, studentName, className) {
	var conStr = "確定取消「" + studentName + "」，報名「" + className + "」課程？";
	if (confirm(conStr)) {
		dojo.xhrPost({
			url : "trainingCancelApply.do",
			content : {
				tarId : tarId
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				if (!response.success)
					alert("儲存失敗，請聯絡系統管理者。");
				trainingShowUpSearchList2();
			}
		});
	}
}
//====違規項目維護====
function trainingIllegalList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingIllegalList.do", "divTrainingInitBottom");
}
function trainingIllegalListPage(pageNo) {
	dojoAjaxHref("trainingIllegalList.do?page=" + pageNo, "divTrainingInitBottom");
}
function trainingIllegalForm(itemNo) {
	var param = "itemNo=" + itemNo;
	nbgDialogPopup("trainingIllegalForm.do?" + param, "違規原因編輯");
}
function trainingIllegalSave(itemNo) {
	var param = "itemNo=" + itemNo;
	var theForm = document.getElementById("trainingIllegalEditForm");
	if (theForm.reason.value == "") {
		alert("請輸入「違規原因」。");
		theForm.reason.focus();
	} else if (theForm.reason.value.length > 20) {
		alert("「違規原因」超過最大長度20個字元，請重新輸入。");
		theForm.reason.focus();
	} else {
		dojo.xhrPost({
			url : "trainingIllegalSave.do",
			form : theForm,
			content : {
				itemNo : itemNo
			},
			load : function(response, ioArgs) {
				alert(response);
				nbgDialogClose();
				trainingIllegalList();
			}
		});
	}
}
function trainingIllegalDel(itemNo) {
	if (confirm("確定刪除此違規項目？")) {
		dojo.xhrPost({
			url : "trainingIllegalDel.do",
			content : {
				itemNo : itemNo
			},
			load : function(response, ioArgs) {
				alert(response);
				trainingIllegalList();
			}
		});
	}
}
//===錄取通知維護====
function trainingNotificationList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingNotificationList.do", "divTrainingInitBottom");
}
function trainingNotificationListPage(pageNo) {
	dojoAjaxHref("trainingNotificationList.do?page=" + pageNo, "divTrainingInitBottom");
}
function trainingNotificationForm(itemNo) {
	var param = "itemNo=" + itemNo;
	nbgDialogPopup("trainingNotificationForm.do?" + param, "錄取通知範本編輯");
}
function trainingNotificationSave(itemNo) {
	var param = "itemNo=" + itemNo;
	var theForm = document.getElementById("trainingNotificationEditForm");
	if (theForm.notifyName.value == "") {
		alert("請輸入「範本名稱」。");
		theForm.notifyName.focus();
	} else if (theForm.notifyName.value.length > 100) {
		alert("「範本名稱」超過最大長度100個字元，請重新輸入。");
		theForm.reason.focus();
	//} else if (theForm.notifyContent.value == "") {
		//alert("請輸入「內容」。");
		//theForm.notifyContent.focus();
	} else if (theForm.notifyContent.value.length > 255) {
		alert("「內容」超過最大長度255個字元，請重新輸入。");
		theForm.reason.focus();
	} else {
		dojo.xhrPost({
			url : "trainingNotificationSave.do",
			form : theForm,
			content : {
				itemNo : itemNo
			},
			load : function(response, ioArgs) {
				alert(response);
				nbgDialogClose();
				trainingNotificationList();
			}
		});
	}
}
function trainingNotificationDel(itemNo) {
	if (confirm("確定刪除此範本？")) {
		dojo.xhrPost({
			url : "trainingNotificationDel.do",
			content : {
				itemNo : itemNo
			},
			load : function(response, ioArgs) {
				alert(response);
				trainingNotificationList();
			}
		});
	}
}
//====教室資料維護====
function trainingClassroomList() {
	dojoAjaxHref("trainingClassroomList.do", "divTrainingMain");
}
function trainingClassroomListPage(pageNo) {
	dojoAjaxHref("trainingClassroomList.do?page=" + pageNo, "divTrainingMain");
}
function trainingClassroomForm(itemNo) {
	var param = "itemNo=" + itemNo;
	nbgDialogPopup("trainingClassroomForm.do?" + param, "教室編輯");
}
function trainingClassroomSave(itemNo) {
	var theForm = document.getElementById("trainingClassroomForm");
	if (theForm.roomName.value == "") {
		alert("請輸入「教室名稱」。");
		theForm.roomName.focus();
	} else if (theForm.roomLocation.value == "") {
		alert("請輸入「教室位置」。");
		theForm.roomLocation.focus();
	} else if (isNaN(theForm.seatingCount.value)) {
		alert("「座位數」欄位必須為數字。");
		theForm.seatingCount.focus();
	} else {
		dojo.xhrPost({
			url : "trainingClassroomSave.do",
			form : theForm,
			content : {
				itemNo : itemNo
			},
			load : function(response, ioArgs) {
				alert(response);
				nbgDialogClose();
				trainingClassroomList();
			}
		});
	}
}
function trainingClassroomDel(itemNo) {
	if (confirm("確定刪除教室資料？")) {
		dojo.xhrPost({
			url : "trainingClassroomDel.do",
			content : {
				itemNo : itemNo
			},
			load : function(response, ioArgs) {
				alert(response);
				trainingClassroomList();
			}
		});
	}
}
//===上傳教室照片===
function fileUploadForClassroom() {
	if (fileUploadChk()) { //---先統一檢查1.是否已選檔案？2.是否重複檔名？---
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			//---1.sample：各系統自行更改改為bulletin、car、resources、training等等代碼。---
			//---2.sample/sampleFileUpload：各系統自行導向自己的view。---
			url : "fileUpload.do?funcId=training&rtnView=training/trainingClassroomUpload",
			handleAs : "html", //response type from the server
			handle : function(response, ioArgs) {
				//alert(response);
			}
		});
	}
}
//====顯示教室上傳介面====
function trainingClassroomUploadForm(quota) {
	eipDialogPopup("fileUploadForm.do?uploadQuota=" + quota + "&jscript=eipFileUpload('trainingClassroomUpload','" + quota + "')", "上傳教室照片");
}
//====課程管理者設定====
function trainingClassMgrList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingClassMgrList.do", "divTrainingInitBottom");
}
function trainingClassMgrMain() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingClassMgrMain.do", "divTrainingInitBottom");
}
function trainingMgrPop() {
	//Lifan 20140515只選擇一二級機關
	//eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingMgrSelected','選擇機關');
	//eipDialogPopup('orgtreeOrgIndex.do?excuteFunction=trainingMgrSelected','選擇機關');
	//20150310 文羽,改新版
	//eipDialogPopup('contactOuTree.do?excuteFunction=trainingMgrSelected&filter=ouLevel=*','選擇機關');
	//eipDialogPopup('contactDialogIndex.do?excuteFunction=trainingMgrSelected&target=ouOnly','選擇對象');
	eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingMgrSelected', '選擇機關')
}
function trainingMgrSelected(orgType, orgName, orgDn) {
	if (orgType != "DEFAULT") {
		eipDialogClose();
		document.getElementById("selectOuBtn").disabled = true;
		document.getElementById("selectOuBtn").value = "讀取中...";
	}
	dojo.xhrPost({
		url : "trainingClassMgrShow.do",
		content : {
			orgDn : orgDn,
			orgName : orgName
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if (response.responseStr.indexOf("SUCCESS") != -1) {
				if (orgType != "DEFAULT") {
					document.getElementById("selectOuBtn").disabled = false;
					document.getElementById("selectOuBtn").value = "請選擇";
				}
				document.getElementById("divOrgName").innerHTML = response.orgName;
				document.getElementById("ou").value = response.trainingOuDn;
				document.getElementById("divOrgName").style.display = "block";
				document.getElementById("divClassMgr").style.display = "block";
				document.getElementById("divClassMgrAdd").style.display = "block";
				var classMgrList = response.classMgrList;
				var html = [];
				var htmlStr = "";
				for (var i = 0; i < classMgrList.length; i++) {
					html.push("<span style=\"white-space:nowrap\">");
					html.push("<img src=\"images/tree/person_on.png\"/>");
					html.push(classMgrList[i].givenName);
					html.push(includeMgrDeleteHtml(classMgrList[i].dn, "divClassMgr", classMgrList[i].givenName, "trainingClassMgrDel"));
					html.push("<input type=\"hidden\" name=\"members\" value=\""
						+ classMgrList[i].dn + "\">");
					html.push("<br>");
					html.push("</span>");
				}
				htmlStr = html.join("|");
				htmlStr = htmlStr.replace(/\|/g, ' ');
				var newdiv = document.createElement("div");
				newdiv.innerHTML = htmlStr;
				var container = document.getElementById("divClassMgr");
				while (container.firstChild) {
					container.removeChild(container.firstChild);
				}
				container.appendChild(newdiv);
			} else if (response.responseStr.indexOf("errorCode1") != -1) {
				document.getElementById("divOrgName").style.display = "none";
				document.getElementById("divClassMgr").style.display = "none";
				if (orgType != "DEFAULT") {
					document.getElementById("selectOuBtn").disabled = false;
					document.getElementById("selectOuBtn").value = "請選擇";
				}
				alert("請選擇一或二級機關。");
			} else if (response.responseStr.indexOf("errorCode0") != -1) {
				document.getElementById("divOrgName").style.display = "none";
				document.getElementById("divClassMgr").style.display = "none";
				if (orgType != "DEFAULT") {
					document.getElementById("selectOuBtn").disabled = false;
					document.getElementById("selectOuBtn").value = "請選擇";
				}
				alert("系統發生錯誤，錯誤代碼：2");
			}
		}
	});
}
function includeMgrDeleteHtml(removeDn, divObj, givenName, funName) {
	var html = "<img src=\"images/delete.gif\" onclick=\"deleteMgrInForm(this,'" + removeDn + "','" + divObj + "','" + givenName + "','" + funName + "')\"/>";
	return html;
}
function deleteMgrInForm(obj, removeDn, divObj, givenName, funName) {
	var ou = document.getElementById("ou").value;
	eval(funName + "('" + ou + "','" + removeDn + "','" + givenName + "');");
	//trainingClassMgrDel(ou,removeDn,givenName);
	obj.parentNode.parentNode.removeChild(obj.parentNode);
}
//====勾選課程管理者(可多選)====
/*function trainingClassMgrAdd(ou){
	var theDns = orgtreeChkAll3();	//====程式位於box_oregtree.js=======
	//alert(theDns);	//===將多個DN以分號(;)串起來===
	if(theDns){
		dojo.xhrPost({ 
			url: "trainingClassMgrAdd.do",	//===新增權限===
			content: {masterDns: theDns, ou: ou},
			load: function(response, ioArgs) {
				if(response.indexOf("SUCCESS") != -1){
					alert("新增成功");
					trainingClassMgrList();
				}else if(response.indexOf("errorCode0") != -1){
					alert("新增失敗，請聯絡系統管理者。");
				}
				eipDialogClose();
			}
		});
	}
}*/

function trainingClassMgrAdd(ou) {
	var theDns = orgtreeChkAll3(); //====程式位於box_orgtree.js=======
	var ou = document.getElementById("ou").value;
	if (theDns) {
		//eipDialogClose();
		dojo.xhrPost({
			url : "trainingClassMgrAdd.do", //===新增權限===
			content : {
				masterDns : theDns,
				ou : ou
			},
			load : function(response, ioArgs) {
				//alert(response);
				if (response.indexOf("SUCCESS") != -1) {
					//memberShow(theDns, "divClassMgr");
					aJaxMemberShow(theDns, "divClassMgr", "both");
					eipDialogClose();
				} else if (response.indexOf("errorCode1") != -1) {
					alert("新增失敗，此功能不提供選擇群組，請重新選擇人員。");
				} else if (response.indexOf("errorCode0") != -1) {
					alert("新增失敗，請聯絡系統管理者。");
				}

			}
		});
	}
}
//====刪除課程管理者====
function trainingClassMgrDel(ou, dn, givenname) {
	if (confirm("確定刪除「" + givenname + "」？")) {
		dojo.xhrPost({
			url : "trainingClassMgrDel.do", //===刪除權限===
			content : {
				masterDn : dn,
				ou : ou
			},
			load : function(response, ioArgs) {
				if (response.indexOf("errorCode0") != -1) {
					alert("系統發生錯誤，錯誤代碼：2");
				}
			}
		});
	}
}
//====機關管理者設定====
function trainingOrgMgrList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingOrgMgrList.do", "divTrainingInitBottom");
}
//====勾選機關管理者(可多選)====
function trainingOrgMgrAdd() {
	var theDns = orgtreeChkAll3(); //====程式位於box_oregtree.js=======
	var ou = document.getElementById("ou").value;
	//alert(theDns);	//===將多個DN以分號(;)串起來===
	if (theDns) {
		dojo.xhrPost({
			url : "trainingOrgMgrAdd.do", //===新增權限===
			content : {
				masterDns : theDns,
				ou : ou
			},
			load : function(response, ioArgs) {
				if (response.indexOf("errorCode1") != -1) {
					alert("新增失敗，此功能不提供選擇群組，請重新選擇人員。");
				} else {
					alert(response);
					eipDialogClose();
					//trainingOrgMgrList();
					//memberShow(theDns, "divOrgMgr");
					aJaxMemberShow(theDns, "divOrgMgr", "person");
				}
			}
		});
	}
}



//====刪除機關管理者====
function trainingOrgMgrDel(ou, dn, givenname) {
	if (confirm("確定刪除「" + givenname + "」？")) {
		dojo.xhrPost({
			url : "trainingOrgMgrDel.do", //===刪除權限===
			content : {
				masterDn : dn,
				ou : ou
			},
			load : function(response, ioArgs) {
				alert(response);
			//trainingOrgMgrList();
			}
		});
	}
}
//====課程查詢====
/*function trainingClassSearch(){
	document.getElementById("tdTrainingInitTop").style.display = "block";
	dojoAjaxHref("trainingClassSearch.do", "divTrainingInitTop");
	//dojoAjaxHref("trainingClassSearchList.do", "divTrainingInitBottom");
}*/
function trainingClassSearchList() {
	var sdate = document.getElementById("trainingSearchSDate").value;
	var edate = document.getElementById("trainingSearchEDate").value;
	var crtUserRole = document.getElementById("crtUserRole").value;
	//var sortType = document.getElementById("sortType").value;

	if (sdate > edate) {
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	} else {
		dijit.byId("divTrainingInitBottom").set("href", "trainingClassSearchList.do?" + dojo.formToQuery("trainingClassSearchForm"));
	}
}
function trainingClassSearchListPage(pageNo) {
	dojoAjaxHref("trainingClassSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("trainingClassSearchForm"), "divTrainingInitBottom");
}

function trainingClassSearchListSort(sortName) {
	var preSortName = document.getElementById("sortName").value;
	document.getElementById("sortName").value = sortName;
	var sortMode = document.getElementById("sortMode").value;

	if (sortMode == null || sortMode == '' || sortMode == 'desc') {
		document.getElementById("sortMode").value = 'asc';
	} else {
		document.getElementById("sortMode").value = 'desc';
	}

	if (preSortName != sortName) {
		document.getElementById("sortMode").value = 'asc';
	}
	trainingClassSearchList();
}
//====課程詳細資料====
function trainingDetailView(itemNo) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingDetailView.do?itemNo=" + itemNo, "divTrainingInitBottom");
}
function trainingDetailViewPopup(itemNo, type) {
	//document.getElementById("tdTrainingInitTop").style.display = "none";
	//dojoAjaxHref("trainingDetailView.do?itemNo="+itemNo, "divTrainingInitBottom");
	var param = (type || type != null) ? "itemNo=" + itemNo + "&viewOnly=Y&type=" + type : "itemNo=" + itemNo + "&viewOnly=Y";
	eipDialogPopup("trainingDetailView.do?" + param, "課程基本資料");

}
function trainingDetailViewPopupSwcb(itemNo, type, branchId) {//水保客製代入課程梯次
	//document.getElementById("tdTrainingInitTop").style.display = "none";
	//dojoAjaxHref("trainingDetailView.do?itemNo="+itemNo, "divTrainingInitBottom");
	var param = (type || type != null) ? "itemNo=" + itemNo + "&viewOnly=Y&type=" + type + "&branchId=" + branchId : "itemNo=" + itemNo + "&viewOnly=Y" + "&branchId=" + branchId;
	eipDialogPopup("trainingDetailView.do?" + param, "課程基本資料");

}
//====講師詳細資料====
function trainingLecturerDetail(itemNo) {
	var param = "itemNo=" + itemNo;
	eipDialogPopup("trainingLecturerDetail.do?" + param, "講師資料");
}
//====講師資料維護====
function trainingLecturerList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingLecturerList.do", "divTrainingInitBottom");
}
function trainingLecturerListPage(pageNo) {
	dojoAjaxHref("trainingLecturerList.do?page=" + pageNo, "divTrainingInitBottom");
}
function trainingLecturerForm(itemNo) {
	var param = "itemNo=" + itemNo;
	nbgDialogPopup("trainingLecturerForm.do?" + param, "講師資料編輯");
}
function trainingLecturerSave(itemNo) {
	var param = "itemNo=" + itemNo;
	var theForm = document.getElementById("trainingLecturerEditForm");
	if (theForm.lecturerName.value == "") {
		alert("請輸入「講師姓名」。");
		theForm.lecturerName.focus();
	/*}else if(theForm.lecturerSId.value == ""){
		alert("請輸入「身份證字號」。");
		theForm.lecturerSId.focus();*/
	} else {
		dojo.xhrPost({
			url : "trainingLecturerSave.do",
			form : theForm,
			content : {
				itemNo : itemNo
			},
			load : function(response, ioArgs) {
				alert(response);
				nbgDialogClose();
				trainingLecturerList();
			}
		});
	}
}
function trainingLecturerDel(itemNo) {
	if (confirm("確定刪除此講師資料？")) {
		dojo.xhrPost({
			url : "trainingLecturerDel.do",
			content : {
				itemNo : itemNo
			},
			load : function(response, ioArgs) {
				alert(response);
				trainingLecturerList();
			}
		});
	}
}
//====本人報名====
function trainingApplyMain(itemNo) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingApplyMain.do?itemNo=" + itemNo, "divTrainingInitBottom");
}
//====我的學習歷程-學習地圖本人報名====
function trainingLearningMapApplyMain(itemNo,mode){
	eipDialogPopup("trainingApplyMain.do?itemNo=" + itemNo + "&mode="+mode , "課程梯次-本人報名");
}
function trainingApplyConfirm(itemNo, ouQuota, ouWaitingQuota, refreshId="") {
	//var food = findSelection("foodType");
	//nbgDialogPopup("trainingApplyConfirm.do?submitFun=trainingApplySave('"+itemNo+"','"+ouQuota+"','"+ouWaitingQuota+"','"+food+"')", "課程報名");
//123
	var food = findSelection("foodType");
	nbgDialogPopup("trainingApplyConfirm.do?submitFun=trainingApplySave('" + itemNo + "','" + ouQuota + "','" + ouWaitingQuota + "','" + refreshId + "')", "課程報名");
}

/*function trainingApplySave(itemNo, ouQuota, ouWaitingQuota) {
	//if(food == 'undefined')
	//	food = null;
	//alert(food);
	var theRadios = document.getElementsByName("applyConfirm");
	var theRadioValue = "";
	for (j = 0; j < theRadios.length; j++) {
		if (theRadios[j].checked) {
			theRadioValue = theRadios[j].value;
		}
	}
	if (theRadioValue == "") {
		alert("請勾選同意或不同意。");
	} else {

		var totalApplyCount = 1; //本次報名人數

		dojo.xhrPost({
			url : "trainingApplyRecordCheckQuota.do",
			content : {
				itemNo : itemNo,
				substitute : "1",
				applyCount : totalApplyCount
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				var msg = response.responseString;
				if (response.responseString.indexOf("nowarning") != -1) {
					msg = "確定報名？";
				}
				if (response.success == false) {
					alert(response.responseString);
				} else {

					if (confirm(msg)) {
						document.getElementById("btnApplySave").value = "儲存中...";
						document.getElementById("btnApplySave").disabled = true;
						document.getElementById("btnBack").disabled = true;
						dojo.xhrPost({
							url : "trainingApplySave.do",
							//content: {itemNo: itemNo,ouQuota: ouQuota, ouWaitingQuota: ouWaitingQuota,applyConfirm:theRadioValue, food:food},
							content : {
								itemNo : itemNo,
								ouQuota : ouQuota,
								ouWaitingQuota : ouWaitingQuota,
								applyConfirm : theRadioValue
							},
							form : "trainingApplyForm",
							load : function(response, ioArgs) {
								if (response.indexOf("SUCCESS") != -1)
									alert("報名成功。");
								else if (response.indexOf("OrgMgrCheck") != -1)
									alert("報名作業尚須機關管理者審核通過。");
								else if (response.indexOf("errorCode1") != -1)
									alert("您已報名過此課程。");
								else if (response.indexOf("errorCode0") != -1)
									alert("儲存失敗，請聯絡系統管理者。");
								trainingInit();
							}
						});
					}
				}
			}
		});

	}
	nbgDialogClose();
}*/
function trainingApplySave(itemNo, ouQuota, ouWaitingQuota, refreshId="") {
	//if(food == 'undefined')
	//	food = null;
	//alert(food);
	var theRadios = document.getElementsByName("applyConfirm");
	var theRadioValue = "";
	for (j = 0; j < theRadios.length; j++) {
		if (theRadios[j].checked) {
			theRadioValue = theRadios[j].value;
		}
	}
	if (theRadioValue == "") {
		alert("請勾選同意或不同意。");
	} else {

		var totalApplyCount = 1; //本次報名人數

		dojo.xhrPost({
			url : "trainingApplyRecordCheckQuota.do",
			content : {
				itemNo : itemNo,
				substitute : "1",
				applyCount : totalApplyCount
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				var msg = response.returnMsg;
				if (response.returnMsg.indexOf("nowarning") != -1) {
					msg = "確定報名？";
				}
				if (response.success == false) {
					alert(response.returnMsg);
				} else {

					if (confirm(msg)) {
						document.getElementById("btnApplySave").value = "儲存中...";
						document.getElementById("btnApplySave").disabled = true;
						document.getElementById("btnBack").disabled = true;
						dojo.xhrPost({
							url : "trainingApplySave.do",
							//content: {itemNo: itemNo,ouQuota: ouQuota, ouWaitingQuota: ouWaitingQuota,applyConfirm:theRadioValue, food:food},
							content : {
								itemNo : itemNo,
								ouQuota : ouQuota,
								ouWaitingQuota : ouWaitingQuota,
								applyConfirm : theRadioValue
							},
							form : "trainingApplyForm",
							handleAs : "json",
							load : function(response, ioArgs) {
								alert(response.returnMsg);
								// 20250805 報名後要刷新報名頁不回到課程列表
								if(refreshId != "" && dijit.byId(refreshId)){
									dijit.byId(refreshId).refresh();
								} else {
									trainingInit();
								}
							}
						});
					}
				}
			}
		});

	}
	nbgDialogClose();
}
//====代理報名-有公務帳號====
function trainingApplyOtherMain(itemNo) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingApplyOtherMain.do?itemNo=" + itemNo, "divTrainingInitBottom");
}



function trainingApplyOtherPop1() {
	eipDialogPopup('trainingApplyOtherTree.do', '選擇對象');
}
function trainingApplyMemberSelected() {
	var theDns = orgtreeChkAll3(); // ====程式位於box_oregtree.js=======
	var theForm = document.getElementById("trainingApplyOtherForm");
	var govOrgOu = theForm.govOrgOu.value;
	var identity = theForm.identity.value;
	var pass = true;
	//alert(theDns);
	//alert(identity);

	if (theDns) {
		var dnArr = theDns.split(";");

		if (identity != null && identity == "user") {

			for (var i = 0; i < dnArr.length; i++) {
				if (dnArr[i].indexOf(govOrgOu) == -1) {
					alert("請選擇同一機關內人員。");
					pass = false;
					break;
				}
			}
		}
		for (var i = 0; i < dnArr.length; i++) {
			if (dnArr[i].indexOf('grp,') != -1) {
				alert("報名勿選擇群組，請重新選擇人員。　");
				pass = false;
				break;
			}
			/*var dnArr2 = dnArr[i].split(",");
			//alert(dnArr2[0]+":"+dnArr2[0].length);
			if(dnArr2[0].length == 10){
				alert("報名勿選擇群組，請重新選擇人員。");
				pass = false;
				break;
			}*/

		}

		if (pass) {
			eipDialogClose();
			//memberShow(theDns, "divTrainingApplyMember1");
			aJaxMemberShow(theDns, "divTrainingApplyMember1", "person");
		}
	}
}
function trainingApplyOtherPop2(id) {
	var outStudentMail = document.getElementsByName("outStudentMail");
	nbgDialogPopup("trainingApplyOutStudentForm.do?tcbId=" + id+"&outStudentMail="+outStudentMail, "上課學員報名表");
}
function trainingApplyOutStudentSubmit() {
	var theForm = document.getElementById("trainingApplyOutStudentForm");
	var outStudentMail = document.getElementsByName("outStudentMail");
	var mailsum = 0;
	for(i=0;i<outStudentMail.length;i++){
		if(theForm.studentMail.value==outStudentMail[i].value){
			mailsum=mailsum+1;
		}
	}
	if (theForm.studentName.value == "") {
		alert("請輸入「姓名」。");
		theForm.studentName.focus();
	} else if (theForm.studentMail.value == "") {
		alert("請輸入「E-Mail」。");
		theForm.studentMail.focus();
	} else if (!theForm.studentMail.value.match(/^\w+((-\w+)|(\.\w+))*\@[A-Za-z0-9]+((\.|-)[A-Za-z0-9]+)*\.[A-Za-z]+$/)) {
		alert("請檢查電子郵件格式是否正確。");
		theForm.studentMail.focus();
	} else if (mailsum>0) {
		alert("電子郵件重複新增");
		theForm.studentMail.focus();
	}  else if (document.getElementById("isApply") != undefined && document.getElementById("isApply").checked && theForm.outStudentSid.value == "") {
		alert("請輸入「身份證字號」。");
		theForm.outStudentSid.focus();
	} else if (document.getElementById("techCertifySubject") != undefined && document.getElementById("techCertifySubject").value != '' && theForm.outStudentSid.value == "") {
		alert("請輸入「身份證字號」。");
		theForm.outStudentSid.focus();
	} else {
		var html = [];
		var htmlStr = "";
		html.push("<span style=\"white-space:nowrap\">");
		html.push("<img src=\"images/point3.png\"/>");
		html.push("姓名：");
		html.push(theForm.studentName.value);
		html.push("&nbsp;&nbsp;&nbsp;");
		html.push("Email：");
		html.push(theForm.studentMail.value);
		html.push("&nbsp;&nbsp;&nbsp;");
		/*if(theForm.studentMobile.value != ""){
			html.push("手機：");
			html.push(theForm.studentMobile.value);
		}
		if(theForm.studentCompany.value != ""){
			html.push("&nbsp;&nbsp;&nbsp;");
			html.push("服務單位：");
			html.push(theForm.studentCompany.value);
			html.push("&nbsp;&nbsp;&nbsp;");
		}*/
		html.push("<img src='images/delete.gif' onclick=\"deleteObjInForm(this)\"/>");
		html.push("<br>");
		html.push("<input type=\"hidden\" name=\"outStudentName\" value=\""
			+ theForm.studentName.value + "\">");
		html.push("<input type=\"hidden\" name=\"outStudentMail\" value=\""
			+ theForm.studentMail.value + "\">");
		html.push("<input type=\"hidden\" name=\"outStudentMobile\" value=\""
			+ theForm.studentMobile.value + "\">");
		html.push("<input type=\"hidden\" name=\"outStudentCompany\" value=\""
			+ theForm.studentCompany.value + "\">");
		html.push("<input type=\"hidden\" name=\"outStudentSid\" value=\""
			+ theForm.outStudentSid.value + "\">");
		/*html.push("<input type=\"hidden\" name=\"outStudentBirthday\" value=\""
				+ document.getElementById("outStudentBirthday").value + "\">");*/
		/*if (document.getElementById("isApply") != undefined) {
			html.push("<input type=\"hidden\" name=\"isApply\" value=\""
				+ theForm.isApply.value + "\">");
		}*/
		if (theForm.isApply != undefined) {
			var apply =$("input[name='isApply']:checked").val(); 
			   if( typeof(apply) == "undefined"){
				   alert("請選擇是否申請終身學習時數。");
				   return;
			   }else{
				   html.push("<input type=\"hidden\" name=\"isApply\" value=\""
							+ apply + "\">");
			   }
		}
		if (document.getElementById("techCertifySubject") != undefined) {
			html.push("<input type=\"hidden\" name=\"techCertifySubject\" value=\""
				+ theForm.techCertifySubject.value + "\">");
		}
		/*if (theForm.foodType != undefined) {
			html.push("<input type=\"hidden\" name=\"foodType\" value=\""
				+ theForm.foodType.value + "\">");
		}*/
		if (theForm.foodType != undefined) {
			var ftype =$("input[name='foodType']:checked").val(); 
			   if( typeof(ftype) == "undefined"){
				   alert("請選擇餐點。");
				   return;
			   }else{
				   html.push("<input type=\"hidden\" name=\"foodType\" value=\""
							+ ftype + "\">");
			   }
		}
		if (theForm.videoMeeting != undefined) {
			var vtype =$("input[name='videoMeeting']:checked").val(); 
			   if( typeof(vtype) == "undefined"){
				   alert("請選擇餐點。");
				   return;
			   }else{
				   html.push("<input type=\"hidden\" name=\"videoMeeting\" value=\""
							+ vtype + "\">");
			   }
		}
		html.push("</span>");
		htmlStr = html.join("|");
		htmlStr = htmlStr.replace(/\|/g, ' ');
		nbgDialogClose();
		var newdiv = document.createElement("div");
		newdiv.innerHTML = htmlStr;
		var container = document.getElementById("divTrainingApplyMember2");
		container.appendChild(newdiv);
	}
}
function trainingApplyOtherConfirm(itemNo, ouQuota, ouWaitingQuota) {
	nbgDialogPopup("trainingApplyConfirm.do?submitFun=trainingApplyOtherSave('" + itemNo + "','" + ouQuota + "','" + ouWaitingQuota + "')", "課程報名");

}
function trainingCheckArrayItemsIsDuplicate(arr) {
	var map = {},
		i,
		size;

	for (i = 0, size = arr.length; i < size; i++) {
		if (map[arr[i]]) {
			return true;
		}
		map[arr[i]] = true;
	}

	return false;
}
function trainingApplyOtherSave(itemNo, ouQuota, ouWaitingQuota) {
	var theRadios = document.getElementsByName("applyConfirm");
	var theRadioValue = "";
	for (j = 0; j < theRadios.length; j++) {
		if (theRadios[j].checked) {
			theRadioValue = theRadios[j].value;
		}
	}
	if (theRadioValue == "") {
		alert("請勾選同意或不同意。");
	} else {
		var pass = true;
		var passCheck = false;
		var members = document.getElementsByName("memberDns");
		var outStudent = document.getElementsByName("outStudentMail");
		var totalApplyCount = members.length + outStudent.length; //本次報名人數
		var dnsArr = [];
		if (members.length == 0 && outStudent.length == 0) {
			alert("尚未選擇學員。");
			pass = false;
		} else {
			//有選學員，檢查是否重覆
			for (var i = 0; i < members.length; i++) {
				dnsArr.push(document.getElementsByName("memberDns")[i].value);
			}
			var result = trainingCheckArrayItemsIsDuplicate(dnsArr);
			console.log(result);
			if (result) {
				alert("您選擇重覆的學員，請重新選取。");
				pass = false;
			}
		}

		/*var s = members.toString();
		alert(s);
		for(var i=0;i<members.length;i++) {
			if(s.indexOf(members[i])>-1) {
				alert("您選擇重覆的學員，請重新選取。");
				pass = false;
				break;
			}
		}*/
		/*if(trainingCheckRepeat(members)){
			pass = true;
		}else{
			alert("您選擇重覆的學員，請重新選取。");
			pass = false;
		}*/
		if (pass) {

			//if(confirm("確定報名？")){
			var theForm = document.getElementById("trainingApplyOtherForm");
			//form:theForm,
			dojo.xhrPost({
				url : "trainingApplyRecordCheckQuota.do",
				form : theForm,
				content : {
					itemNo : itemNo,
					substitute : "2",
					applyCount : totalApplyCount
				},
				handleAs : "json",
				load : function(response, ioArgs) {
					var msg = response.returnMsg;
					if (response.returnMsg.indexOf("nowarning") != -1) {
						msg = "確定報名？";
					}
					if (response.success == false) {
						alert(response.returnMsg);
					} else {
						//if(confirm(msg)){
						document.getElementById("btnApplyOtherSave").value = "儲存中...";
						document.getElementById("btnApplyOtherSave").disabled = true;
						document.getElementById("btnBack").disabled = true;
						dojo.xhrPost({
							url : "trainingApplyOtherSave.do",
							form : theForm,
							handleAs : "json",
							content : {
								itemNo : itemNo,
								ouQuota : ouQuota,
								ouWaitingQuota : ouWaitingQuota,
								applyConfirm : theRadioValue
							},
							load : function(response, ioArgs) {
								if (response.responseString.indexOf("errorCode1") != -1) {
									alert("報名失敗！此功能不提供選擇群組，請重新選擇人員。");
									document.getElementById("btnApplyOtherSave").disabled = false;
									document.getElementById("btnApplyOtherSave").value = "報名";
									document.getElementById("btnBack").disabled = false;

								} else if (response.responseString.indexOf("errorCode2") != -1) {
									alert("報名失敗！不可跨機關報名。");
									document.getElementById("btnApplyOtherSave").disabled = false;
									document.getElementById("btnApplyOtherSave").value = "報名";
									document.getElementById("btnBack").disabled = false;
								} else if (response.responseString.indexOf("errorCode3") != -1) {
									alert("報名失敗！您選擇的學員可能無權限參加此課程，請重新選擇。");
									document.getElementById("btnApplyOtherSave").disabled = false;
									document.getElementById("btnApplyOtherSave").value = "報名";
									document.getElementById("btnBack").disabled = false;
								} else if (response.responseString.indexOf("errorCode4") != -1) {
									alert("報名失敗！您選擇的學員無法辨識所屬單位，請聯絡系統管理者設定。");
									document.getElementById("btnApplyOtherSave").disabled = false;
									document.getElementById("btnApplyOtherSave").value = "報名";
									document.getElementById("btnBack").disabled = false;
								} else if (response.responseString.indexOf("報名成功") != -1) {
									alert("報名成功。");
									//這邊加一個其他資訊確認
									var food = document.getElementById("isApplyFood").value;
									var videoMeeting = document.getElementById("isVideoMeeting").value;
									var techCertify = document.getElementById("isTechCertify").value;
									var parking = document.getElementById("isParking").value;
									var applyNotice = document.getElementById("isApplyNotice").value;
									var idList = response.applyIdList;
									if ((food == 1 || techCertify == 1 || parking == 1 || applyNotice == 1 || videoMeeting == 1) && response.insideStudentSize > 0) {
										//alert(idList.toString());
										nbgDialogPopup("trainingApplyFoodCheck.do?applyIdList=" + idList.toString() + "&tcbId=" + itemNo, "其他資訊確認");
									}
									trainingApplyOtherMain(itemNo);
								} else {
									alert(response.responseString);
									document.getElementById("btnApplyOtherSave").disabled = false;
									document.getElementById("btnApplyOtherSave").value = "報名";
									document.getElementById("btnBack").disabled = false;
								}
							}
						});
					//}
					}



				}
			});
		}
	}
	nbgDialogClose();
}
//====報名審核狀況====
function trainingApplyRecordCheckStatus(itemNo, ou, title) {
	var param = "itemNo=" + itemNo + "&ou=" + ou;
	nbgDialogPopup("trainingApplyRecordCheckStatus.do?" + param, title);
}

//====報名狀況====
function trainingApplyStatus(itemNo, ou, isQualified, title) {
	var param = "itemNo=" + itemNo + "&ou=" + ou + "&isQualified=" + isQualified;
	nbgDialogPopup("trainingApplyStatus.do?" + param, title);
}
//====我的學習歷程====
function trainingStudyRecordSearch() {
	//document.getElementById("tdTrainingInitTop").style.display = "block";
	//document.getElementById("tdTrainingInitBottom").style.display = "none";
	dojoAjaxHref("trainingStudyRecordSearch.do", "divTrainingInitTop");
}
function trainingStudyRecordSearchList() {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var sdate = document.getElementById("trainingSearchSDate").value;
	var edate = document.getElementById("trainingSearchEDate").value;
	if (sdate > edate) {
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	} else {
		dijit.byId("divTrainingInitBottom").set("href", "trainingStudyRecordSearchList.do?" + dojo.formToQuery("trainingStudyRecordSearchForm"));
	}
}
function trainingStudyRecordSearchExport() {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var sdate = document.getElementById("trainingSearchSDate").value;
	var edate = document.getElementById("trainingSearchEDate").value;
	if (sdate > edate) {
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	} else {
		//alert(dojo.formToQuery("trainingStudyRecordSearchForm"));
		window.open("trainingStudyRecordSearchExport.do?" + dojo.formToQuery("trainingStudyRecordSearchForm"));
	//dijit.byId("divTrainingInitBottom").set("href", "trainingStudyRecordSearchExport.do?" + dojo.formToQuery("trainingStudyRecordSearchForm"));
	}
}
function trainingStudyRecordSearchListPage(pageNo) {
	dojoAjaxHref("trainingStudyRecordSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("trainingStudyRecordSearchForm"), "divTrainingInitBottom");
}
//====我的學習歷程-詳細資料====
function trainingStudyRecordDetail(tcId, tsrId, studentName) {
	dojoAjaxHref("trainingStudyRecordDetail.do?tcId=" + tcId + "&tsrId=" + tsrId + "&studentName=" + encodeURIComponent(studentName), "divTrainingInitBottom");
}
function trainingStudyRecordDetail2(tcId, tsrId, studentName) {
	nbgDialogPopup("trainingStudyRecordDetail2.do?tcId=" + tcId + "&tsrId=" + tsrId + "&studentName=" + encodeURIComponent(studentName) , "詳細資料");
}
//====開課作業====
/*function trainingEditMain(tId){
	document.getElementById("tdTrainingInitTop").style.display = "none";
	var param = "tId="+tId;
	dojoAjaxHref("trainingEditMain.do?"+param, "divTrainingInitBottom");

}*/
//====課程編輯====
function trainingEditMain(tId, classType) {
	if (classType == '' || classType == undefined)
		classType = 0;
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var param = "tId=" + tId + "&classType=" + classType;
	dojoAjaxHref("trainingEditMain.do?" + param, "divTrainingInitBottom");
}
//====開課作業-基本資料====
function trainingMasterMainShow() {
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var param = "tId=" + tId;
	if(document.getElementById("branchCountSelected") != null){
		param = param + "&branchCountSelected="+document.getElementById("branchCountSelected").value;
	}
	dojoAjaxHref("trainingMasterMain.do?" + param, "tabTrainingClass");
}
//====顯示公務人員終身學習時數的設定div====
function trainingGovCertifyShow() {
	document.getElementById("divTrainingGovCertify").style.display = "block";
}
//====隱藏公務人員終身學習時數的設定div====
function trainingGovCertifyNoShow() {
	document.getElementById("divTrainingGovCertify").style.display = "none";
}
//====顯示技師積分的設定div====
function trainingTechCertifyShow() {
	document.getElementById("divTrainingTechCertify").style.display = "block";
}
//====隱藏技師積分的設定div====
function trainingTechCertifyNoShow() {
	document.getElementById("divTrainingTechCertify").style.display = "none";
}
//====顯示違規警示的設定div====
function trainingIllSetShow() {
	document.getElementById("divTrainingIllSet").style.display = "block";
}
//====隱藏違規警示的設定div====
function trainingIllSetNoShow() {
	document.getElementById("divTrainingIllSet").style.display = "none";
}
//====開課作業-梯次資料====
function trainingBranchMainShow(tcbId) {
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var classType = theEditForm.classType.value;
	var param = "tId=" + tId + "&tcbId=" + tcbId + "&classType=" + classType;
	if (tId == "") {
		alert("請先輸入「基本資料」。");
		trainingEditMain(tId, classType);
	} else {
		dojoAjaxHref("trainingBranchMain.do?" + param, "tabTrainingBranch");
	}
}
//====開課作業-預覽與開課====
function trainingPreviewShow() {
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var classType = theEditForm.classType.value;
	var param = "tId=" + tId + "&act=new";
	if (tId == "") {
		alert("請先輸入「基本資料」。");
		trainingEditMain(tId, classType);
	} else {
		dojoAjaxHref("trainingPreview.do?" + param, "tabTrainingPreview");
	}
}
//====開課作業-選擇協辦單位====
function trainingDeptPop() {
	eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingDeptSelected', '選擇對象');

}
//===選擇組織機關單位(單選)===
function trainingDeptSelected(orgType, orgName, orgDn) {
	//alert("機關單位DN："+orgDn);
	//alert("機關單位名稱："+orgName);
	dojo.xhrPost({
		url : "trainingDeptPath.do",
		content : {
			deptDn : orgDn
		},
		load : function(response, ioArgs) {
			document.getElementById("deptSub").value = response;
			eipDialogClose();
		}
	});
}
//===上傳課程教材附檔===
function trainingfileUploadForm(quota, div, title) {
	eipDialogPopup("fileUploadForm.do?uploadQuota=" + quota + "&jscript=eipFileUpload('trainingUpload','" + quota + "')&otherParam=" + div, title);
}
function fileUploadForTrainingMaster() {
	if (fileUploadChk()) {
		//var arrFilename = document.getElementsByName("filename");
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingFileUpload.do?funcId=training&rtnView=training/trainingMasterFileUpload",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}
//===上傳課程公文附檔===
function fileUploadForTrainingDoc() {
	if (fileUploadChk()) {
		//var arrFilename = document.getElementsByName("filename");
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingFileUpload.do?funcId=training&rtnView=training/trainingDocFileUpload",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}
//===上傳課表===
function fileUploadForTrainingTimeTable() {
	if (fileUploadChk()) {
		//var arrFilename = document.getElementsByName("filename");
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingFileUpload.do?funcId=training&rtnView=training/trainingTimeTableFileUpload",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}
//===上傳課程影音===
function fileUploadForTrainingLink() {
	if (fileUploadChkVideo()) {
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingFileUpload.do?funcId=training&rtnView=training/trainingLinkFileUpload",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}
//===上傳數位課程封面===
function fileUploadForTrainingVideoCover() {
	if (fileUploadChk()) {
		//var arrFilename = document.getElementsByName("filename");
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingFileUpload.do?funcId=training&rtnView=training/video/trainingVideoCoverFileUpload",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}
//===課程問卷===
//function trainingVotePop(){
//	var param = "voteId=&voteDn=";
//	nbgDialogPopup('voteEditMain.do?'+param,'編輯課程問卷')
//}
//====儲存基本資料====
function trainingMasterSave(itemNo) {
	var colorCode = '#ffffb3';
	var theForm = document.getElementById("trainingMasterForm");
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var classType = theEditForm.classType.value;
	var govCertify = get_radio_value("govCertify", "1");
	var techCertify = get_radio_value("techCertify", "1");
	//var govCertifyUploadWay = get_radio_value("govCertifyUploadWay", "1");
	var techCertifyCount = get_checkbox_count("trainingTechCertify");
	//alert(techCertify);
	//alert(techCertifyCount);
	if (itemNo == '' && tId != '') {
		//新增後修改
		itemNo = tId;
	}
	if (theForm.className.value == "") {
		alert("請輸入「課程名稱」。");
		$('.musthave').css('background-color', colorCode);
		theForm.className.focus();
	} else if (theForm.publishDept.value == "") {
		alert("請輸入「主辦機關/單位」。");
		$('.musthave').css('background-color', colorCode);
		theForm.publishDept.focus();
	// 水保不要判斷這兩個欄位所以拿掉 20181128@Morris
	/*
	}else if(theForm.purpose.value == ""){
		alert("請輸入「課程目的」。");
		theForm.purpose.focus();
	}else if(theForm.outline.value == ""){
		alert("請輸入「內容簡介」。");
		theForm.outline.focus();
	*/
	} /*else if (theForm.teachTime.value == "0") {
		alert("請選擇「課程時數」。");
		$('.musthave').css('background-color', colorCode);
	} */else if (theForm.attendTimes.value == "") {
		alert("請輸入「應簽到次數」。");
		$('.musthave').css('background-color', colorCode);
		theForm.attendTimes.focus();
	/*}else if(!checkPositiveNumber(theForm.attendTimes, "應簽到次數", "GT")){	*/
	} else if (govCertify == "1" && theForm.certifyDegree.value == "") {
		alert("請輸入「學位學分」。");
	} else if (govCertify == "1" && theForm.certifyClassType.value == "") {
		alert("請輸入「課程類別代碼」。");
	} else if (govCertify == "1" && theForm.certifyLocation.value == "") {
		alert("請輸入「上課縣市」。");
	} else if (govCertify == "1" && theForm.certifyPeriod.value == "") {
		alert("請輸入「期別」。");
	} else if (govCertify == "1" && !checkPositiveNumber(theForm.certifyPeriod, "期別", "GT")) {
	} else if (govCertify == "1" && theForm.certifyUnit.value == "") {
		alert("請輸入「訓練總數單位」。");
	}/* else if (govCertify == "1" && theForm.certifyClassType.value != "337" && !checkRate(theForm.teachTime.value)) {
		//課程類別337才能存小數
		alert("您選擇的課程類別代碼須配合「整數」的「課程時數」，「課程時數」請指定整數。");
	}*/ else if (theForm.eipTrainingTechCertify.value == "TRUE" && techCertify == "1" && techCertifyCount == 0) {
		alert("請勾選「適用科別」。");
	} else if (theForm.eipId.value == 'swcb' && tId=='' && (theForm.publishDn.value=='' || theForm.publishDn.value.indexOf('vender') !== -1) && theForm.userDn.value.indexOf('vender') !== -1){
		alert("廠商開課，請指定「局內」承辦人。");
	} else {
		$('.musthave').css('background-color', '');
		document.getElementById("trainingMasterSaveBtn").value = "儲存中...";
		document.getElementById("trainingMasterSaveBtn").disabled = true;
		document.getElementById("trainingMasterNextBtn").disabled = true;
		document.getElementById("trainingMasterResetBtn").disabled = true;
		//alert("22");
		try {
			dojo.xhrPost({
				url : "trainingMasterSave.do",
				content : {
					itemNo : itemNo,
					classType : classType
				},
				form : theForm,
				handleAs : "json",
				load : function(response, ioArgs) {
					//alert("11");
					try {
						document.getElementById("tId").value = response.tId;
						document.getElementById("classType").value = response.classType;
						if (response.responseStr.indexOf("成功") != -1) {
							document.getElementById("trainingMasterSaveBtn").value = "儲存";
							document.getElementById("trainingMasterSaveBtn").disabled = false;
							document.getElementById("trainingMasterNextBtn").disabled = false;
							document.getElementById("trainingMasterResetBtn").disabled = false;
							alert("請繼續填寫梯次資料，以完成開課。");
							changTabSelect("tabTrainingMain", "tabTrainingBranch");
						}else{
							alert(response.responseStr);
						}
					} catch (e) {
						changTabSelect("tabTrainingMain", "tabTrainingBranch");
						logMyErrors(e) // 把例外物件傳給錯誤處理器
					}
				}
			});
		} catch (e) {
			changTabSelect("tabTrainingMain", "tabTrainingBranch");
			logMyErrors(e) // 把例外物件傳給錯誤處理器2
		}
	//finally
	//{
	//	changTabSelect("tabTrainingMain","tabTrainingBranch");
	//}
	}
}
//====顯示梯次新增頁面====
function trainingAddBranchShow() {
	//document.getElementById("divAddTrainingBranch").style.display = "block";
	//document.getElementById("divTrainingBranchBtn").style.display = "block";

	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var classType = theEditForm.classType.value;
	var param = "tId=" + tId + "&tcbId=" + "&InsertBranch=Y" + "&classType=" + classType;
	if (tId == "") {
		alert("請先輸入「基本資料」。");
		trainingEditMain(tId, classType);
	} else {
		dojoAjaxHref("trainingBranchMain.do?" + param, "tabTrainingBranch");
	}

}
/*//====講師資料-身份證帶出姓名、學經歷====
function trainingLecturerShow(obj){
	var sid = document.getElementById(obj).value.replace(" ", "");
	if(sid.length == 10){
		//alert("!");
		dojo.xhrPost({ 
			url: "trainingLecturerShow.do",
			content: {sid:sid},
			handleAs: "json",
			load: function(response, ioArgs) {
				//alert("!!");
				document.getElementById("lecturerId").value = response.id;
				document.getElementById("lecturerName").value = response.name;
				document.getElementById("lecturerExperience").value = response.experience;
			}
		});
	}
}*/
//====講師資料-姓名帶出其他資料====
function trainingLecturerShow(obj) {
	var name = document.getElementById(obj).value.replace(" ", "");
	if (name.length == 3) {
		//alert("!");
		dojo.xhrPost({
			url : "trainingLecturerShow.do",
			content : {
				name : name
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				//alert("!!");
				document.getElementById("lecturerId").value = response.id;
				document.getElementById("lecturerName").value = response.name;
				document.getElementById("lecturerExperience").value = response.experience;
				document.getElementById("lecturerStudyRecord").value = response.study;
				document.getElementById("lecturerPosition").value = response.position;
			}
		});
	}
}

function selectHour(){
	var trainingDigitalSign = document.getElementById("trainingDigitalSign").value;
	var theForm = document.getElementById("trainingClassBranchMainForm");
	var realHour = parseFloat(theForm.realHour.value);
	var digitalHour = parseFloat(theForm.digitalHour.value);
	var total = realHour+digitalHour;
	var trainingAdmitHours = document.getElementsByName("trainingAdmitHour");
	var trainingAdmitDigitalHours = document.getElementsByName("trainingAdmitDigitalHour");
	var trainingDigitalSignIds = document.getElementsByName("trainingDigitalSignId");
	document.getElementById("totalHour").value = total;
	if(trainingDigitalSignIds.length==0){
		for(var i = 0;i<trainingAdmitHours.length;i++){
			document.getElementsByName("trainingAdmitHour")[i].value = "0";
		}
		for(var i = 0;i<trainingAdmitDigitalHours.length;i++){
			document.getElementsByName("trainingAdmitDigitalHour")[i].value = "0";
		}
		if(trainingDigitalSign==1){
			document.getElementsByName("trainingAdmitHour")[0].value = realHour;
			document.getElementsByName("trainingAdmitDigitalHour")[0].value = digitalHour;
		}
		
	}
	hourDistribution();
}
//顯示尚需分配的時數

function hourDistribution(){
	var trainingDigitalSign = document.getElementById("trainingDigitalSign").value;
	var theForm = document.getElementById("trainingClassBranchMainForm");
	var realHour = parseFloat(theForm.realHour.value);
	var digitalHour = parseFloat(theForm.digitalHour.value);
	var beaconTimes = document.getElementsByName("trainingAdmitHour");
	var beaconDigitalTimes = document.getElementsByName("trainingAdmitDigitalHour");
	var trainingDigitalSignIds = document.getElementsByName("trainingDigitalSignId");
	var totalbeaconTimes = parseFloat("0");
	var totalbeaconDigitalTimes = parseFloat("0");
	if(trainingDigitalSignIds.length>0){
		for(var i = 0;i<trainingDigitalSignIds.length;i++){
			totalbeaconTimes=totalbeaconTimes+parseFloat(document.getElementById("trainingAdmitHour"+trainingDigitalSignIds[i].value).value);
			totalbeaconDigitalTimes=totalbeaconDigitalTimes+parseFloat(document.getElementById("trainingAdmitDigitalHour"+trainingDigitalSignIds[i].value).value);
		}
	}
	if(beaconTimes.length>0){
		for(var i = 0;i<beaconTimes.length;i++){
			if(beaconTimes[i].value==null||beaconTimes[i].value==0){
				continue;
			}
			totalbeaconTimes=totalbeaconTimes+parseFloat(beaconTimes[i].value);
		}
	}
	if(beaconDigitalTimes.length>0){
		for(var i = 0;i<beaconDigitalTimes.length;i++){
			if(beaconDigitalTimes[i].value==null||beaconDigitalTimes[i].value==0){
				continue;
			}
			totalbeaconDigitalTimes=totalbeaconDigitalTimes+parseFloat(beaconDigitalTimes[i].value);
		}
	}
	var needRealHour = realHour - totalbeaconTimes;
	var needDigitalHour = digitalHour - totalbeaconDigitalTimes;
	var realHourMsg = "";
	var digitalHourMsg = "";
	if(needRealHour<0){
		realHourMsg = "超過實體時數"+(0-needRealHour)+"小時";
	}else if(needRealHour>0){
		realHourMsg = "少於實體時數"+needRealHour+"小時";
	}else if(needRealHour==0){
		realHourMsg = "";
	}
	if(needDigitalHour<0){
		digitalHourMsg = "超過數位時數"+(0-needDigitalHour)+"小時";
	}else if(needDigitalHour>0){
		digitalHourMsg = "少於數位時數"+needDigitalHour+"小時";
	}else if(needDigitalHour==0){
		digitalHourMsg = "";
	}
	
	if(trainingDigitalSign==1){
		document.getElementById("backMsg").innerHTML='<font color="red">'+realHourMsg+'  '+digitalHourMsg+'</font>';
	}
	
}
//====儲存梯次資料====
function trainingBranchSave(tcbId) {
	/*var orgCheck = document.getElementById("isOrgCheck1").checked;
	var conStr = "您已設定本課程，使用者報名時需經由機關管理者審核通過，確認後不可修改。";
	if(orgCheck != undefined && orgCheck){
		if(!confirm(conStr)){
			return;
		}
	}*/

	// 開課作業 or 我的草稿 
	var theEditForm = document.getElementById("trainingEditForm");
	var theForm = document.getElementById("trainingClassBranchMainForm");
	var tId = theEditForm.tId.value;
	var classType = theEditForm.classType.value;
	var totalLesson = document.getElementById("totalLesson");
	//var resSel = theForm.classroomFromResource.selectedIndex;
	//var resValue = theForm.classroomFromResource.options[resSel].value;
	var pass = true;
	
	
	var trainingDigitalSign = document.getElementById("trainingDigitalSign").value;
	if(trainingDigitalSign==1){
		var realHour = parseFloat(theForm.realHour.value);
		var digitalHour = parseFloat(theForm.digitalHour.value);
		var totalHour = parseFloat(document.getElementById("totalHour").value);
		var beaconTimes = document.getElementsByName("trainingAdmitHour");
		var beaconDigitalTimes = document.getElementsByName("trainingAdmitDigitalHour");
		var trainingDigitalSignIds = document.getElementsByName("trainingDigitalSignId");
		var totalbeaconTimes = parseFloat("0");
		var totalbeaconDigitalTimes = parseFloat("0");
		if(trainingDigitalSignIds.length>0){
			for(var i = 0;i<trainingDigitalSignIds.length;i++){
				totalbeaconTimes=totalbeaconTimes+parseFloat(document.getElementById("trainingAdmitHour"+trainingDigitalSignIds[i].value).value);
				totalbeaconDigitalTimes=totalbeaconDigitalTimes+parseFloat(document.getElementById("trainingAdmitDigitalHour"+trainingDigitalSignIds[i].value).value);
			}
		}
		if(beaconTimes.length>0){
			for(var i = 0;i<beaconTimes.length;i++){
				if(beaconTimes[i].value==null||beaconTimes[i].value==0){
					continue;
				}
				totalbeaconTimes=totalbeaconTimes+parseFloat(beaconTimes[i].value);
			}
		}
		if(beaconDigitalTimes.length>0){
			for(var i = 0;i<beaconDigitalTimes.length;i++){
				if(beaconDigitalTimes[i].value==null||beaconDigitalTimes[i].value==0){
					continue;
				}
				totalbeaconDigitalTimes=totalbeaconDigitalTimes+parseFloat(beaconDigitalTimes[i].value);
			}
		}
		if(totalbeaconTimes!=realHour||totalbeaconDigitalTimes!=digitalHour){
			alert("【課程時數】必須等於【數位報到認列總時數】");
			pass = false;
		}
	}
	var hasTrainingAdmitHour = [];
	var trainingAdmitHourInput = document.getElementsByTagName("input");
	for(var i = 0; i < trainingAdmitHourInput.length; i++) {
	    if(trainingAdmitHourInput[i].name.indexOf('trainingAdmitHour') == 0) {
	    	hasTrainingAdmitHour.push(trainingAdmitHourInput[i]);
	    }
	    if(trainingAdmitHourInput[i].name.indexOf('trainingAdmitDigitalHour') == 0) {
	    	hasTrainingAdmitHour.push(trainingAdmitHourInput[i]);
	    }
	}
	if (hasTrainingAdmitHour.length > 0) {
		for (var i = 0; i < hasTrainingAdmitHour.length ; i++) {
			if (!hasTrainingAdmitHour[i].value.trim().match(/^[0-9]+\.{0,}[0-9]{0,}$/)){
				alert("「本次報到認列時數」請輸入數字");
				pass = false;
				break;
			}
		}
	}
	
	//if(document.getElementById("onlineApply1").checked){ //2013/09/02 by stacy 取消  是否開放線上報名 onlineApply的使用 
	if (theForm.cancelLimit != undefined && theForm.cancelLimit.value == "") {
		pass = false;
		alert("請輸入「取消報名限制」。");
		theForm.cancelLimit.focus();
	} else if (theForm.cancelLimit != undefined && theForm.cancelLimit.value != "") {
		if (!checkPositiveNumber(theForm.cancelLimit, '取消報名限制', 'GE')) {
			pass = false;
		}
	/*
	if(isNaN(theForm.cancelLimit.value)){
		alert("「取消報名限制」請輸入數字。");
		theForm.cancelLimit.focus();
	}
	*/
	}else if (document.getElementById("notifyWay1").checked == false && document.getElementById("notifyWay2").checked == false) {
		pass = false;
		alert("請輸入「錄取通知方式」。");
	}else if (classType == "1" && theForm.contactContent != null && theForm.contactContent.value == "") {
		pass = false;
		alert("請輸入「聯絡方式」。");
		theForm.contactContent.focus();
	} else if (totalLesson != undefined && totalLesson.value == "0") {
		pass = false;
		alert("請輸入「課表」。");
	}
	/*else if(document.getElementById("approve1").checked == false && document.getElementById("approve2").checked == false){
		pass = false;
		alert("請輸入「報名是否須審核」。");
	}*/
	/*
	if (pass) {
		if (document.getElementById("notifyWay1").checked) {
			if (theForm.notifyContent != null && theForm.notifyContent.value == "") {
				pass = false;
				alert("請輸入「錄取通知內容」。");
				theForm.notifyContent.focus();
			}
		}
	}*/
	//}
	var memberCns = document.getElementsByName("memberCns");
	var memberCheck = true;
	for(var i = 0;i<memberCns.length;i++){
		if(memberCns[i].value.toLowerCase() == document.getElementById("classPublishUid").value.toLowerCase() || memberCns[i].value.toLowerCase() == document.getElementById("classEditUid").value.toLowerCase()){
			memberCheck = false;
			break;
		}
	}
	
	if (pass) {
		// 
		// if(theForm.lecturerName.value == ""){
		// 	pass = false;
		// 	alert("請輸入「講師姓名」。");
		// 	theForm.lecturerName.focus();
		// }else if(theForm.lecturerPosition.value == ""){
		// 	pass = false;
		// 	alert("請輸入「講師現職」。");
		// 	theForm.lecturerPosition.focus();
		// }else if(theForm.lecturerExperience.value == ""){
		// 	pass = false;
		// 	alert("請輸入「講師經歷」。");
		// 	theForm.lecturerExperience.focus();
		//}else if(theForm.classroomInput.value == "" && resValue == 0){
		//2013/09/02 教室改為直接輸入即可
		// }else if(theForm.meetingRoom.value == "room" &&  theForm.room.value == ""){
		if (theForm.meetingRoom.value == "room" && theForm.room.value == "") {
			pass = false;
			alert("請輸入「上課地點」。");
		} else if (dijit.byId("startDate") == "" || dijit.byId("startTime") == "" || dijit.byId("endDate") == "" || dijit.byId("endTime") == "") {
			pass = false;
			alert("請輸入「上課時間」。");
		//}else if (  (dijit.byId("startDate") > dijit.byId("endDate") ) ){
		} else if ( (dijit.byId("startDate").get('displayedValue') + " " + dijit.byId("startTime").get('displayedValue') > dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("endTime").get('displayedValue')) ) {
			pass = false;
			alert("上課結束時間不得早於開始時間。");
		} else if ( (dijit.byId("applyStartDate") == "" || dijit.byId("applyStartTime") == "" || dijit.byId("applyEndDate") == "" || dijit.byId("applyEndTime") == "") ) {
			pass = false;
			alert("請輸入「報名時間」。");
		//}else if (  (dijit.byId("applyStartDate") > dijit.byId("applyEndDate") ) ){
		} else if ( (dijit.byId("applyStartDate").get('displayedValue') + " " + dijit.byId("applyStartTime").get('displayedValue') > dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue')) ) {
			pass = false;
			alert("報名結束時間不得早於報名開始時間。");
		//}else if(dijit.byId("applyStartDate") > dijit.byId("startDate") ){
		} else if (dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue') > dijit.byId("startDate").get('displayedValue') + " " + dijit.byId("startTime").get('displayedValue')) {
			pass = false;
			alert("報名時間應設定在上課時間之前。(" + dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue') + ">" + dijit.byId("startDate").get('displayedValue') + " " + dijit.byId("startTime").get('displayedValue') + ")");
		//}else if( dijit.byId("applyEndDate") > dijit.byId("endDate") ){
		} else if (dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue') > dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("endTime").get('displayedValue')) {
			pass = false;
			alert("報名時間應設定在上課時間之前。(" + dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue') + ">" + dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("endTime").get('displayedValue') + ")");
		} else if (dijit.byId("beaconStartDate") != undefined && (dijit.byId("beaconStartDate").get('displayedValue') + " " + dijit.byId("beaconStartTime").get('displayedValue') > dijit.byId("beaconEndDate").get('displayedValue') + " " + dijit.byId("beaconEndTime").get('displayedValue'))) {
			pass = false;
			alert("Beacon報到結束時間不得早於開始時間。");
		} else if (theForm.totalHour.value == 0 || theForm.totalHour.value == ""||theForm.totalHour.value==null) {
			pass = false;
			alert("請設定時數，總時數不可等於0");
		//} else if (theForm.totalQuota.value == "") {
			//pass = false;
		 	//alert("請輸入「正取總名額」。");
		} else if (isNaN(theForm.totalQuota.value)) {
			pass = false;
			alert("「正取總名額」請輸入數字。");
		} else if (theForm.totalQuota.value < 0) {
			pass = false;
			alert("「正取總名額」請輸0或是正整數。");
		//} else if (theForm.totalWaitingQuota.value == "") {
			//pass = false;
			//alert("請輸入「備取總名額」。");
		} else if (isNaN(theForm.totalWaitingQuota.value)) {
			pass = false;
			alert("「備取總名額」請輸入數字。");
		} else if (theForm.totalWaitingQuota.value < 0) {
			pass = false;
			alert("「備取總名額」請輸0或是正整數。");
		} else if(!memberCheck){
			pass = false;
			alert("協辦人不得包含課程承辦人及課程發布人。");
		} else if (theForm.certifyClassType.value != "337" && ((!checkRate(theForm.realHour.value)&&theForm.realHour.value!="0")|| (!checkRate(theForm.digitalHour.value)&&theForm.digitalHour.value!="0")) ) {
		//課程類別337才能存小數
		pass = false;
		alert("您選擇的課程類別代碼須配合「整數」的「課程時數」，「課程時數」請指定整數。");
		}
			/*else if(  document.getElementById("limitType1").checked){
				if(theForm.qAll.value == "" || theForm.wAll.value == ""){
					pass = false;
					alert("請輸入「配額」。");
				}else{
					if(isNaN(theForm.qAll.value) || isNaN(theForm.wAll.value)){
						pass = false;
						alert("「配額」請輸入數字。");
					}
				}
			}*/ else if (document.getElementById("limitType2") != null && document.getElementById("limitType2").checked) {
			var depts = document.getElementsByName("limitDept");
			var totalQuota = parseInt(document.getElementById("totalQuota").value);
			var totalWaitingQuota = parseInt(document.getElementById("totalWaitingQuota").value);
			var deptTotalQuota = 0;
			var deptTotalWQuota = 0;
			for (var i = 0; i < depts.length; i++) {
				var dept = depts[i].value;
				var ptr1 = dept.indexOf("=");
				var ptr2 = dept.indexOf(",");
				var orgOu = dept.substring(ptr1 + 1, ptr2);
				var qTextId = "q" + orgOu;
				var wTextId = "w" + orgOu;
				console.log(qTextId);
				if (document.getElementById(qTextId).value == "" || document.getElementById(wTextId).value == "") {
					pass = false;
					alert("請輸入「配額」。");
				} else if (isNaN(document.getElementById(qTextId).value) || isNaN(document.getElementById(wTextId).value)) {
					pass = false;
					alert("「配額」請輸入數字。");
				} else if (document.getElementById(qTextId).value < 0 || document.getElementById(wTextId).value < 0) {
					pass = false;
					alert("「配額」請輸入0或是正整數。");
				}
			}
			//檢查機關的配額是否 = 總名額
			if (pass) {
				for (var i = 0; i < depts.length; i++) {
					var dept = depts[i].value;
					var ptr1 = dept.indexOf("=");
					var ptr2 = dept.indexOf(",");
					var orgOu = dept.substring(ptr1 + 1, ptr2);
					var qTextId = "q" + orgOu;
					var wTextId = "w" + orgOu;
					deptTotalQuota = deptTotalQuota + parseInt(document.getElementById(qTextId).value);
					deptTotalWQuota = deptTotalWQuota + parseInt(document.getElementById(wTextId).value);
				}
				if (totalQuota != deptTotalQuota) {
					pass = false;
					alert("尚有未分配的正取名額 (各機關的「正取配額」加總 必須 與 「正取總名額」相等。)");
				} else if (totalWaitingQuota != deptTotalWQuota) {
					pass = false;
					alert("尚有未分配的備取名額 (各機關的「備取配額」加總 必須 與 「備取總名額」相等。)");
				}
			}
		}
	}
	if (pass) {
		if(document.getElementById("applyNoticeDesc") != null && document.getElementById("applyNoticeDesc").value != '') {
			pass = trainingTextAreaWordsCheck('applyNoticeDesc', '300');
		}
	}
	if (pass) {
		var sel = document.getElementById("assetType");
		var assetTypeName;
		if (sel != undefined) {
			assetTypeName = sel.options[sel.selectedIndex].text;
		}

		document.getElementById("trainingBranchSaveBtn").value = "儲存中...";
		document.getElementById("trainingBranchSaveBtn").disabled = true;
		document.getElementById("trainingBranchNextBtn").disabled = true;
		dojo.xhrPost({
			url : "trainingBranchSave.do",
			content : {
				tcbId : tcbId,
				tId : tId,
				assetTypeName : assetTypeName
			},
			form : theForm,
			handleAs : "json",
			load : function(response, ioArgs) {
				alert(response.responseStr);
				document.getElementById("tId").value = response.tId;
				if (response.responseStr.indexOf("成功") != -1) {
					//changTabSelect("tabTrainingMain","tabTrainingPreview");
					// 開課作業 or 我的草稿
					trainingBranchMainShow('');
				} else {
					document.getElementById("trainingBranchSaveBtn").value = "儲存";
					document.getElementById("trainingBranchSaveBtn").disabled = false;
					document.getElementById("trainingBranchNextBtn").disabled = false;
				}
			}
		});


	}
}

function trainingBranchEditSave(tcbId) {
	// 課中作業 梯次資料編輯 存檔
	var theForm = document.getElementById("trainingClassBranchMainForm");
	var tId = theForm.tId.value;
	//var resSel = theForm.classroomFromResource.selectedIndex;
	//var resValue = theForm.classroomFromResource.options[resSel].value;
	var totalLesson = document.getElementById("totalLesson");
	var trainingDigitalSign = document.getElementById("trainingDigitalSign").value;
	var pass = true;
	var hourEdit = false;
	var classStatus = theForm.classStatus.value;
	var realHour = parseFloat(theForm.realHour.value);
	var digitalHour = parseFloat(theForm.digitalHour.value);
	var rHour = parseFloat(theForm.rHour.value);
	var dHour = parseFloat(theForm.dHour.value);
	if(rHour!=realHour||dHour!=digitalHour)
		hourEdit=true;
	if(trainingDigitalSign==1){
		var totalHour = parseFloat(document.getElementById("totalHour").value);
		var beaconTimes = document.getElementsByName("trainingAdmitHour");
		var beaconDigitalTimes = document.getElementsByName("trainingAdmitDigitalHour");
		var trainingDigitalSignIds = document.getElementsByName("trainingDigitalSignId");
		var totalbeaconTimes = parseFloat("0");
		var totalbeaconDigitalTimes = parseFloat("0");
		if(trainingDigitalSignIds.length>0){
			for(var i = 0;i<trainingDigitalSignIds.length;i++){
				totalbeaconTimes=totalbeaconTimes+parseFloat(document.getElementById("trainingAdmitHour"+trainingDigitalSignIds[i].value).value);
				totalbeaconDigitalTimes=totalbeaconDigitalTimes+parseFloat(document.getElementById("trainingAdmitDigitalHour"+trainingDigitalSignIds[i].value).value);
			}
		}
		if(beaconTimes.length>0){
			for(var i = 0;i<beaconTimes.length;i++){
				if(beaconTimes[i].value==null||beaconTimes[i].value==0){
					continue;
				}
				totalbeaconTimes=totalbeaconTimes+parseFloat(beaconTimes[i].value);
			}
		}
		if(beaconDigitalTimes.length>0){
			for(var i = 0;i<beaconDigitalTimes.length;i++){
				if(beaconDigitalTimes[i].value==null||beaconDigitalTimes[i].value==0){
					continue;
				}
				totalbeaconDigitalTimes=totalbeaconDigitalTimes+parseFloat(beaconDigitalTimes[i].value);
			}
		}
		console.log(totalbeaconDigitalTimes);
		console.log(digitalHour);
		if(totalbeaconTimes!=realHour||totalbeaconDigitalTimes!=digitalHour){
			alert("【課程時數】必須等於【數位報到認列總時數】");
			pass = false;
		}
		
		
	}
	var hasTrainingAdmitHour = [];
	var trainingAdmitHourInput = document.getElementsByTagName("input");
	for(var i = 0; i < trainingAdmitHourInput.length; i++) {
	    if(trainingAdmitHourInput[i].name.indexOf('trainingAdmitHour') == 0) {
	    	hasTrainingAdmitHour.push(trainingAdmitHourInput[i]);
	    }
	    if(trainingAdmitHourInput[i].name.indexOf('trainingAdmitDigitalHour') == 0) {
	    	hasTrainingAdmitHour.push(trainingAdmitHourInput[i]);
	    }
	}
	if (hasTrainingAdmitHour.length > 0) {
		for (var i = 0; i < hasTrainingAdmitHour.length ; i++) {
			if (!hasTrainingAdmitHour[i].value.trim().match(/^[0-9]+\.{0,}[0-9]{0,}$/)){
				alert("「本次報到認列時數」請輸入數字");
				pass = false;
				break;
			}
		}
	}
	if (theForm.cancelLimit != undefined && theForm.cancelLimit.value == "") {
		pass = false;
		alert("請輸入「取消報名限制」。");
		theForm.cancelLimit.focus();
	} else if (theForm.cancelLimit != undefined && theForm.cancelLimit.value != "") {
		if (!checkPositiveNumber(theForm.cancelLimit, '取消報名限制', 'GE')) {
			pass = false;
		}
	/*
	if(isNaN(theForm.cancelLimit.value)){
		alert("「取消報名限制」請輸入數字。");
		theForm.cancelLimit.focus();
	}
	*/
	}
	//if(theForm.onlineApply.value == "1"){
	/*if (theForm.notifyContent != null && theForm.notifyContent.value == "") {
		pass = false;
		alert("請輸入「錄取通知內容」。");
		theForm.notifyContent.focus();
	}*/
	//}

	// 因若有輸入課表時可能會有多位講師，這邊就不強制判斷填寫 20181107@Morris
	// if(theForm.lecturerName.value == ""){
	// 	pass = false;
	// 	alert("請輸入「講師姓名」。");
	// 	theForm.lecturerName.focus();
	// }else if(theForm.lecturerExperience.value == ""){
	// 	pass = false;
	// 	alert("請輸入「講師學經歷」。");
	// 	theForm.lecturerExperience.focus();
	//}else if(theForm.classroomInput.value == "" && resValue == 0){
	// }else if(theForm.meetingRoom.value == "room"){
		
	//20230418增加數位報到開放時間「多筆」檢查
	var beaconStartDates = document.querySelectorAll("[name^='beaconStartDate']");
	var beaconStartTimes = document.querySelectorAll("[name^='beaconStartTime']");
	var beaconEndDates = document.querySelectorAll("[name^='beaconEndDate']");
	var beaconEndTimes = document.querySelectorAll("[name^='beaconEndTime']");
	var beaconTimeCheck = true;
	var beaconTimeApplyTimeCheck = true;
	var beaconTimeApplyTimeCheck2 = true;
	console.log('beaconStartDates.length:'+beaconStartDates.length);
	if (beaconStartDates.length > 0 ) {
		for(var i = 0; i < beaconStartDates.length; i++){
			console.log('beaconStartDates[i].value:'+beaconStartDates[i].value);
			if(new Date(beaconStartDates[i].value.replace(/\//g, "-") + " " + beaconStartTimes[i].value.substring(1)) > new Date(beaconEndDates[i].value.replace(/\//g, "-") + " " + beaconEndTimes[i].value.substring(1))){
				//console.log('beaconStartDates[i].value:'+beaconStartDates[i].value);
				beaconTimeCheck = false;
			} else if(new Date(dijit.byId("startDate").get('displayedValue') + " 00:00:00") > new Date(beaconStartDates[i].value.replace(/\//g, "-") + " 00:00:00")){
				beaconTimeApplyTimeCheck = false;
			} else if(new Date(beaconEndDates[i].value.replace(/\//g, "-") + " 00:00:00") > new Date(dijit.byId("endDate").get('displayedValue') + " 00:00:00")){
				beaconTimeApplyTimeCheck2 = false;
			}
		}	
	}
			
	var memberCns = document.getElementsByName("memberCns");
	var memberCheck = true;
	for(var i = 0;i<memberCns.length;i++){
		console.log(memberCns[i].value.toLowerCase() +','+ document.getElementById("classPublishUid").value.toLowerCase());
		console.log(memberCns[i].value.toLowerCase() +','+ document.getElementById("classEditUid").value.toLowerCase());
		if(memberCns[i].value.toLowerCase() == document.getElementById("classPublishUid").value.toLowerCase() || memberCns[i].value.toLowerCase() == document.getElementById("classEditUid").value.toLowerCase()){
			console.log(memberCns[i].value.toLowerCase() +','+ document.getElementById("classPublishUid").value.toLowerCase());
		console.log(memberCns[i].value.toLowerCase() +','+ document.getElementById("classEditUid").value.toLowerCase());
			memberCheck = false;
			break;
		}
	}
	console.log(theForm.totalHour.value);
	if (theForm.meetingRoom.value == "room" && theForm.room.value == "") {
		pass = false;
		alert("請輸入「上課地點」。");
	} else if (dijit.byId("startDate") == "" || dijit.byId("startTime") == "" || dijit.byId("endDate") == "" || dijit.byId("endTime") == "") {
		pass = false;
		alert("請輸入「上課時間」。");
	} else if ( (dijit.byId("startDate").get('displayedValue') + " " + dijit.byId("startTime").get('displayedValue') > dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("endTime").get('displayedValue')) ) {
		pass = false;
		alert("上課結束時間不得早於開始時間。");
	} else if (theForm.applyEndDate.value > dijit.byId("startDate").get('displayedValue') + " " + dijit.byId("startTime").get('displayedValue')) {
		pass = false;
		alert("報名時間應設定在上課時間之前。(" + theForm.applyStartDate.value + ">" + dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("startTime").get('displayedValue') + ")");
	} else if (theForm.applyEndDate.value > dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("endTime").get('displayedValue')) {
		pass = false;
		alert("報名時間應設定在上課時間之前。(" + theForm.applyEndDate.value + ">" + dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("endTime").get('displayedValue') + ")");
	} else if (beaconStartDates.length > 0 && !beaconTimeCheck) {
		pass = false;
		alert("數位報到結束時間不得早於開始時間。");
	} else if (beaconStartDates.length > 0 && !beaconTimeApplyTimeCheck) {
		pass = false;
		alert("數位報到日期不得早於上課開始日期。");
	} else if (beaconStartDates.length > 0 && !beaconTimeApplyTimeCheck2) {
		pass = false;
		alert("數位報到日期不得晚於上課結束日期。");
	} else if ((document.getElementById("govCertify") && document.querySelector('input[name="govCertify"]:checked').value == 1) && (theForm.totalHour.value == 0 || theForm.totalHour.value == "" || theForm.totalHour.value == null)) {
		pass = false;
		alert("請設定時數，總時數不可等於0");
	} else if (theForm.certifyClassType.value != "337" && ((!checkRate(theForm.realHour.value)&&theForm.realHour.value!="0")|| (!checkRate(theForm.digitalHour.value)&&theForm.digitalHour.value!="0")) ) {
		//課程類別337才能存小數
		pass = false;
		alert("您選擇的課程類別代碼須配合「整數」的「課程時數」，「課程時數」請指定整數。");
	}
	if (!memberCheck) {
		pass = false;
		alert("協辦人不得包含課程承辦人及課程發布人。");
	} 
	if (totalLesson != undefined && totalLesson.value == "0") {
		pass = false;
		alert("請輸入「課表」。");
	}
	if (pass) {
		if(document.getElementById("applyNoticeDesc") != null && document.getElementById("applyNoticeDesc").value != '') {
			pass =  trainingTextAreaWordsCheck('applyNoticeDesc', '300');
		}
	}
	if (pass&&hourEdit) {
		pass = confirm('若有修改時數，會影響已出席的學生，確定修改？');
	}
	if (pass) {
		var sel = document.getElementById("assetType");
		var assetTypeName;
		if (sel != undefined) {
			assetTypeName = sel.options[sel.selectedIndex].text;
		}
		document.getElementById("trainingBranchSaveBtn").value = "儲存中...";
		document.getElementById("trainingBranchSaveBtn").disabled = true;
		document.getElementById("trainingBranchBackBtn").disabled = true;
		dojo.xhrPost({
			url : "trainingBranchEditSave.do",
			content : {
				tcbId : tcbId,
				tId : tId,
				assetTypeName : assetTypeName
			},
			form : theForm,
			handleAs : "json",
			load : function(response, ioArgs) {
				alert(response.responseStr + response.from);
				if (response.from == undefined || response.from == '') {
					//整個換頁
					if (response.responseStr.indexOf("成功") != -1) {
						//課中作業
						trainingIngList();
					}
				} else {
					//dialog
					if (response.responseStr.indexOf("成功") != -1) {
						nbgDialogClose();
					}
				}
				//恢復button
				document.getElementById("trainingBranchSaveBtn").value = "儲存";
				document.getElementById("trainingBranchSaveBtn").disabled = false;
				document.getElementById("trainingBranchBackBtn").disabled = false;
			}
		});
	}		
}
//結訓作業編輯課程梯次
function trainingBranchExpireEditSave(tcbId) {
	// 課中作業 梯次資料編輯 存檔
	var theForm = document.getElementById("trainingClassBranchMainForm");
	var tId = theForm.tId.value;
	var totalLesson = document.getElementById("totalLesson");
	var pass = true;
	var classStatus = theForm.classStatus.value;
	if (totalLesson != undefined && totalLesson.value == "0") {
		pass = false;
		alert("請輸入「課表」。");
	}
	var memberCns = document.getElementsByName("memberCns");
	var memberCheck = true;
	for(var i = 0;i<memberCns.length;i++){
		if(memberCns[i].value.toLowerCase() == document.getElementById("classPublishUid").value.toLowerCase() || memberCns[i].value.toLowerCase() == document.getElementById("classEditUid").value.toLowerCase()){
			pass = false;
			alert("協辦人不得包含課程承辦人及課程發布人。");
			break;
		}
	}
	if (pass) {
		var sel = document.getElementById("assetType");
		document.getElementById("trainingBranchSaveBtn").value = "儲存中...";
		document.getElementById("trainingBranchSaveBtn").disabled = true;
		document.getElementById("trainingBranchBackBtn").disabled = true;
		dojo.xhrPost({
			url : "trainingBranchEditSave.do",
			content : {
				tcbId : tcbId,
				tId : tId
			},
			form : theForm,
			handleAs : "json",
			load : function(response, ioArgs) {
				alert(response.responseStr);
				if (response.responseStr.indexOf("成功") != -1) {
					trainingExpireList();
				}
			}
		});
	}
}
/*
//====顯示梯次新增頁面====
function trainingAddBranchShow(){
	document.getElementById("divAddTrainingBranch").style.display = "block";
	document.getElementById("divTrainingBranchBtn").style.display = "block";
}
*/
//====顯示線上設定頁面====
function trainingOnlineConfigShow() {
	document.getElementById("divTrainingOnline").style.display = "block";
}
//====隱藏線上設定頁面====
function trainingOnlineConfigNoShow() {
	document.getElementById("divTrainingOnline").style.display = "none";
}
function trainingAddBranchClose() {
	var totalLesson = document.getElementById("totalLesson");
	if (totalLesson != undefined && totalLesson.value == "0") {
		alert("請輸入「課表」。");
		return;
	}
	document.getElementById("divAddTrainingBranch").style.display = "none";
	document.getElementById("divTrainingBranchBtn").style.display = "none";
}
function trainingNotifySelect(content) {
	document.getElementById("notifyContent").value = content;
}
function trainingNext(nextTab) {
	changTabSelect("tabTrainingMain", nextTab);
}
//開課作業 -- 開放全府自由報名 
function trainingLimitType1Click() {
	//將原本所選擇的參訓對象 (機關名額資料) 都清除
	var depts = document.getElementsByName("limitDept");
	if (depts.length > 0) {
		var conStr = "選取開放全府自由報名，將會清除您所設定所有機關單位(包含名額)資料，確定要改為 開放全府自由報名？";
		if (confirm(conStr)) {
			for (var i = depts.length - 1; i >= 0; i--) {
				//depts[i].parentNode.parentNode.removeChild(depts[i].parentNode);
				var dept = depts[i].value;
				var ptr1 = dept.indexOf("=");
				var ptr2 = dept.indexOf(",");
				var orgOu = dept.substring(ptr1 + 1, ptr2);
				var row = document.getElementById("tr_" + orgOu);
				var table = row.parentNode;
				table.deleteRow(row.rowIndex);
			}
			trainingLimitReCalculate();
			document.getElementById('btnPopup').disabled = true;
			//document.getElementById('btnCalcute').disabled=true;
			document.getElementById('divTrainingLimit').style.display = "none";
			document.getElementById("divTrainingQuotaRem").style.display = "none";
			document.getElementById("divTrainingQuotaRem2").style.display = "none";
			document.getElementById('limitTypePrevious').value = "1";
			if (document.getElementById('isOrgCheck1') != undefined && document.getElementById('isOrgCheck1').checked == true) {
				document.getElementById('isOrgCheck2').checked = true;
			}

		} else {
			document.getElementById('limitType1').checked = false;
			document.getElementById('limitType' + document.getElementById('limitTypePrevious').value).checked = true;
		}
	} else {
		document.getElementById('divTrainingLimit').style.display = "none";
		document.getElementById("divTrainingQuotaRem").style.display = "none";
		document.getElementById("divTrainingQuotaRem2").style.display = "none";
		document.getElementById('limitTypePrevious').value = "1";
	}
}
//開課作業 -- 機關單位限額 
function trainingLimitType2Click() {
	if (document.getElementById('limitTypePrevious').value == "1") {
		var totalQuotaStr = document.getElementById("totalQuota").value;
		var totalWaitingQuotaStr = document.getElementById("totalWaitingQuota").value;
		if (totalQuotaStr == "" || totalWaitingQuotaStr == "" || (totalQuotaStr == "0" && totalWaitingQuotaStr == "0")) {
			alert("請先輸入 正取總名額 及 備取總名額。");
			document.getElementById('limitType1').checked = true;
			document.getElementById('limitType2').checked = false;
			return;
		}
	}


	document.getElementById('btnPopup').disabled = false;
	trainingLimitReCalculate();
	document.getElementById("divTrainingQuotaRem").style.display = "block";
	document.getElementById("divTrainingQuotaRem2").style.display = "block";
	document.getElementById("divTrainingLimit").style.display = "block";
	var depts = document.getElementsByName("limitDept");
	for (var i = 0; i < depts.length; i++) {
		var dept = depts[i].value;
		var ptr1 = dept.indexOf("=");
		var ptr2 = dept.indexOf(",");
		var orgOu = dept.substring(ptr1 + 1, ptr2);
		var qTextId = "q" + orgOu;
		var wTextId = "w" + orgOu;
		document.getElementById(qTextId).disabled = false;
		document.getElementById(wTextId).disabled = false;
	}
	/*if (depts.length > 0) {
		document.getElementById('btnCalcute').disabled=false;
	}*/
	document.getElementById('limitTypePrevious').value = "2";
}
function trainingLimitType3Click() {
	if (document.getElementById('limitTypePrevious').value == "1") {
		var totalQuotaStr = document.getElementById("totalQuota").value;
		var totalWaitingQuotaStr = document.getElementById("totalWaitingQuota").value;
		if (totalQuotaStr == "" || totalWaitingQuotaStr == "" || (totalQuotaStr == "0" && totalWaitingQuotaStr == "0")) {
			alert("請先輸入 正取總名額 及 備取總名額。");
			document.getElementById('limitType1').checked = true;
			document.getElementById('limitType3').checked = false;
			return;
		}
	}

	document.getElementById('btnPopup').disabled = false;
	//document.getElementById('btnCalcute').disabled=true;
	document.getElementById("divTrainingLimit").style.display = "block";
	document.getElementById("divTrainingQuotaRem").style.display = "none";
	document.getElementById("divTrainingQuotaRem2").style.display = "block";
	//名額不允許輸入，並清為0 
	var depts = document.getElementsByName("limitDept");
	for (var i = 0; i < depts.length; i++) {
		var dept = depts[i].value;
		var ptr1 = dept.indexOf("=");
		var ptr2 = dept.indexOf(",");
		var orgOu = dept.substring(ptr1 + 1, ptr2);
		var qTextId = "q" + orgOu;
		var wTextId = "w" + orgOu;
		document.getElementById(qTextId).value = "0";
		document.getElementById(wTextId).value = "0";
		document.getElementById(qTextId).disabled = true;
		document.getElementById(wTextId).disabled = true;
	}
	document.getElementById('limitTypePrevious').value = "2";

}
//====開課作業-選擇參訓對象====
/*function trainingLimitDeptPop(){
	eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingLimitDeptSelected','選擇機關單位');
}*/
//====開課作業-選擇參訓對象====
function trainingLimitDeptPop() {
	//eipDialogPopup('contactTreeBox.do?box=dialog&excuteFunction=trainingLimitDeptSelected&filter=objectclass=group','選擇機關單位');
	/*eipDialogPopup('contactDialogIndex.do?excuteFunction=trainingLimitDeptSelected','選擇對象');*/
	eipDialogPopup('orgtreeOrgOuIndex.do?excuteFunction=trainingLimitDeptSelected', '選擇對象');
}

/*
//===選擇組織機關單位(單選)===
function trainingLimitDeptSelectedOld(orgType, orgName, orgDn){
	eipDialogClose();
	var pass = false;
	var limitType = get_radio_value("limitType","1");
	dojo.xhrPost({ 
		url: "trainingOuLevelCheck.do",
		content: {orgDn:orgDn},
		load: function(response, ioArgs) {
			if(response.indexOf("SUCCESS") != -1){
				var delimiter = ",";
				var aryResponse = response.split(delimiter);
				var html = [];
				var htmlStr = "";
				var ptr1 = orgDn.indexOf("=");
				var ptr2 = orgDn.indexOf(",");
				var orgOu = orgDn.substring(ptr1+1,ptr2);
				console.log(orgOu);
				html.push("<span style=\"white-space:nowrap\">");
				html.push("<img src=\"images/tree/ou.gif\"/>");
				html.push(orgName);
				html.push("&nbsp;&nbsp;&nbsp;");
				html.push(includeLimitText(orgOu, limitType));
				html.push("<br>");
				html.push("<input type=\"hidden\" name=\"limitDept\" value=\""
							+ orgDn + "\">");
				html.push("<input type=\"hidden\" name=\"limitDesc\" value=\""
						+ orgName + "\">");
				html.push("<input type=\"hidden\" name=\"quota\" value=\""
						+ aryResponse[1] + "\">");
				html.push("<input type=\"hidden\" name=\"quotaBase\" value=\""
						+ aryResponse[2] + "\">");
				html.push("</span>");
				htmlStr = html.join("|");
				htmlStr = htmlStr.replace(/\|/g, ' ');
				var newdiv = document.createElement("div");
				newdiv.innerHTML = htmlStr;
				var container = document.getElementById("divTrainingLimit");
				container.appendChild(newdiv);
				if (limitType=="2") {
					document.getElementById("btnCalcute").disabled=false;
				}
			}else if(response.indexOf("errorCode1") != -1)
				alert("請選擇一或二級機關。");
			else if(response.indexOf("errorCode0") != -1)
				alert("請選擇一或二級機關。");
		}
	});
}
*/
//===選擇組織機關單位(單選)===
function trainingLimitDeptSelected(orgType, orgName, orgDn) {
	var pass = false;
	var limitType = get_radio_value("limitType", "1");
	var depts = document.getElementsByName("limitDept");

	var ptr1 = orgDn.indexOf("=");
	var ptr2 = orgDn.indexOf(",");
	var orgOu = orgDn.substring(ptr1 + 1, ptr2);
	var orgOuTop6 = orgDn.substring(ptr1 + 1, ptr1 + 6);
	for (var i = 0; i < depts.length; i++) {
		var ptr3 = orgDn.indexOf("=");
		var ptr4 = orgDn.indexOf(",");
		var tempOu = depts[i].value.substring(ptr1 + 1, ptr2);
		if (orgOu.indexOf(tempOu) != -1) {
			alert(orgName + " 已經存在，請重新選取");
			return;
		}
	}
	/*for (var i = 0; i < depts.length; i++) {
		var ptr1t = depts[i].value.indexOf("=");
		var ptr2t = depts[i].value.indexOf(",");
		var orgOuTemp = depts[i].value.substring(ptr1t+1,ptr2t);
		var orgOuTempTop6 = depts[i].value.substring(ptr1t+1,ptr1t+6);
			if (orgOuTop6.indexOf(orgOuTempTop6) != -1 ) {
				alert(orgName + " 已經存在上下層直屬單位，請重新選取");
				return;
			}
	}*/
	eipDialogClose();

	dojo.xhrPost({
		url : "trainingOuLevelCheck.do",
		content : {
			orgDn : orgDn
		},
		load : function(response, ioArgs) {
			if (response.indexOf("SUCCESS") != -1) {
				var delimiter = ",";
				var aryResponse = response.split(delimiter);
				var html = [];
				var htmlStr = "";
				console.log(orgOu);
				var tableTrainingLimit = document.getElementById("tableTrainingLimit");
				var rowCount = tableTrainingLimit.rows.length;
				var row = tableTrainingLimit.insertRow(rowCount);
				row.id = "tr_" + orgOu;
				var cell0 = row.insertCell(0);
				var cell1 = row.insertCell(1);
				var cell2 = row.insertCell(2);
				var cell3 = row.insertCell(3);
				var qStr = "q" + orgOu;
				var wStr = "w" + orgOu;
				htmlStr = "<img src=\"images/tree/ou.gif\"/>" + orgName +
					"<input type=\"hidden\" name=\"limitDept\" value=\"" + orgDn + "\">" +
					"<input type=\"hidden\" name=\"limitDesc\" value=\"" + orgName + "\">" +
					"<input type=\"hidden\" name=\"quota\" value=\"" + aryResponse[1] + "\">" +
					"<input type=\"hidden\" name=\"quotaBase\" value=\"" + aryResponse[2] + "\">";
				var newdiv = document.createElement("div");
				newdiv.innerHTML = htmlStr;
				cell0.appendChild(newdiv);
				htmlStr = "<input id=\"" + qStr + "\" type=\"text\" name=\"" + qStr + "\" value=\"0\" onchange=\"trainingLimitCheckQuota(this, 'quota')\"" +
					(limitType == "2" ? "style=\"display:block;width:50px\"" : "disabled=\"disabled\"") + "/>";
				var newdiv = document.createElement("div");
				newdiv.innerHTML = htmlStr;
				cell1.appendChild(newdiv);

				htmlStr = "<input id=\"" + wStr + "\" type=\"text\" name=\"" + wStr + "\" value=\"0\" onchange=\"trainingLimitCheckQuota(this, 'wquota')\"" +
					(limitType == "2" ? "style=\"display:block;width:50px\"" : "disabled=\"disabled\"") + "/></td>";
				var newdiv = document.createElement("div");
				newdiv.innerHTML = htmlStr;
				cell2.appendChild(newdiv);

				htmlStr = "<img src='images/delete.gif' onclick=\"deleteDeptInTable('tr_" + orgOu + "')\"/>";
				var newdiv = document.createElement("div");
				newdiv.innerHTML = htmlStr;
				cell3.appendChild(newdiv);
			/*
	            cell1.innerHTML = "<input id=\""+qStr + "\" type=\"text\" name=\""+qStr+ "\" value=\"0\" onchange=\"trainingLimitCheckQuota(this, 'quota')\""+ 
					(limitType=="2"?"style=\"display:block\"":"disabled=\"disabled\"") + "/>";
	            cell2.innerHTML = "<input id=\""+wStr + "\" type=\"text\" name=\""+wStr+ "\" value=\"0\" onchange=\"trainingLimitCheckQuota(this, 'wquota')\""+ 
					(limitType=="2"?"style=\"display:block\"":"disabled=\"disabled\"") + "/></td>";
	            cell3.innerHTML = "<img src='images/delete.gif' onclick=\"deleteDeptInTable('tr_" + orgOu +"')\"/>";
*/
			/*if (limitType=="2") {
				document.getElementById("btnCalcute").disabled=false;
			}*/
			} else if (response.indexOf("errorCode2") != -1) {
				alert("請選擇群組。");
			} else if (response.indexOf("errorCode3") != -1) {
				alert("此單位不提供取，請選擇「所屬機關」下的單位。");
			}
		/*}else if(response.indexOf("errorCode1") != -1){
			alert("請選擇一或二級機關。");
		}else if(response.indexOf("errorCode0") != -1){
			alert("請選擇一或二級機關。");
		}*/
		}
	});
}
/*
function includeLimitTextOld(orgOu, limitType) {
	var qStr = "q" + orgOu;
	var wStr = "w" + orgOu;
	var html = "正取配額：<input id=\""+qStr + "\" type=\"text\" name=\""+qStr+ "\" value=\"0\" onchange=\"trainingLimitCheckQuota(this, 'quota')\""+ 
				(limitType=="2"?"style=\"display:block\"":"disabled=\"disabled\"") + "/>";
	html += "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;";
	html += "備取配額：<input id=\""+wStr + "\" type=\"text\" name=\""+wStr+ "\" value=\"0\" onchange=\"trainingLimitCheckQuota(this, 'wquota')\""+ 
				(limitType=="2"?"style=\"display:block\"":"disabled=\"disabled\"") + "/>";
	html += "<img src='images/delete.gif' onclick=\"deleteDeptInTable('tr_" + orgOu +"')\"/>";
	return html;
}
function includeLimitText(orgOu, limitType) {
	var qStr = "q" + orgOu;
	var wStr = "w" + orgOu;
	var html = "<td><input id=\""+qStr + "\" type=\"text\" name=\""+qStr+ "\" value=\"0\" onchange=\"trainingLimitCheckQuota(this, 'quota')\""+ 
				(limitType=="2"?"style=\"display:block\"":"disabled=\"disabled\"") + "/></td>";
	html += "<td><input id=\""+wStr + "\" type=\"text\" name=\""+wStr+ "\" value=\"0\" onchange=\"trainingLimitCheckQuota(this, 'wquota')\""+ 
				(limitType=="2"?"style=\"display:block\"":"disabled=\"disabled\"") + "/></td>";
	html += "<td><img src='images/delete.gif' onclick=\"deleteDeptInTable('tr_" + orgOu +"')\"/></td>";
	return html;
}
*/
function deleteObjInForm(obj) {
	obj.parentNode.parentNode.removeChild(obj.parentNode);
}
function deleteDeptInTable(rowid) {
	var row = document.getElementById(rowid);
	var table = row.parentNode;
	table.deleteRow(row.rowIndex);
	trainingLimitReCalculate();
}
function trainingLimitCalculate() {
	var limitType = get_radio_value("limitType", "1");
	if (limitType == "2") {
		var depts = document.getElementsByName("limitDept");
		var quotas = document.getElementsByName("quota");
		var quotaBases = document.getElementsByName("quotaBase");
		var totalQuota = parseInt(document.getElementById("totalQuota").value);
		var totalWaitingQuota = parseInt(document.getElementById("totalWaitingQuota").value);
		var divTrainingQuotaRem = document.getElementById("divTrainingQuotaRem");
		var quota = 0;
		var quotaBase = 0;
		var deptQuota = 0;
		var deptWaitingQuota = 0;
		var totalDeptQuota = 0;
		var totalDeptWQuota = 0;
		var floatDeptQuota = 0.0;
		for (var i = 0; i < quotas.length; i++) {
			quota = quota + parseInt(quotas[i].value);
			quotaBase = quotaBase + parseInt(quotaBases[i].value);
		}
		if (quota > 0) {
			for (var i = 0; i < depts.length; i++) {
				var dept = depts[i].value;
				var ptr1 = dept.indexOf("=");
				var ptr2 = dept.indexOf(",");
				var orgOu = dept.substring(ptr1 + 1, ptr2);
				var qTextId = "q" + orgOu;
				var wTextId = "w" + orgOu;
				floatDeptQuota = ((totalQuota - quotaBase) * 1.0) * parseInt(quotas[i].value) / quota;
				deptQuota = parseInt(quotaBases[i].value) + Math.floor(floatDeptQuota);
				document.getElementById(qTextId).value = deptQuota;
				document.getElementById(wTextId).value = "0";
				totalDeptQuota = totalDeptQuota + deptQuota;
			}
		} else {
			for (var i = 0; i < depts.length; i++) {
				var dept = depts[i].value;
				var ptr1 = dept.indexOf("=");
				var ptr2 = dept.indexOf(",");
				var orgOu = dept.substring(ptr1 + 1, ptr2);
				var qTextId = "q" + orgOu;
				var wTextId = "w" + orgOu;
				deptQuota = 1;
				document.getElementById(qTextId).value = deptQuota;
				document.getElementById(wTextId).value = "0";
				totalDeptQuota = totalDeptQuota + deptQuota;
			}
		}
		totalDeptQuota = totalQuota - totalDeptQuota;
		totalDeptWQuota = totalWaitingQuota - totalDeptWQuota;

		var element = document.getElementById("divTrainingQuotaRemChild");
		element.parentNode.removeChild(element);
		var newdiv = document.createElement("div");
		newdiv.id = "divTrainingQuotaRemChild";
		newdiv.innerHTML = "尚有正取：" + (totalDeptQuota) + "個名額　　　備取：" + (totalDeptWQuota) + "個名額　　　尚未分配";
		divTrainingQuotaRem.appendChild(newdiv);

	//divTrainingQuotaRem.innerHTML = "";
	//divTrainingQuotaRem.innerHTML = "尚有正取：" + (totalDeptQuota) + "個名額　　　備取：" + (totalDeptWQuota) + "個名額　　　尚未分配";
	}

}

function trainingLimitCheckQuota(changeObject, objectType) {
	var pass = true;
	if (isNaN(changeObject.value)) {
		alert((objectType == "quota" ? "正取" : "備取") + "配額必須輸入數字!");
		changeObject.value = changeObject.defaultValue;
		pass = false;
		changeObject.focus();
	//} else if (parseInt(changeObject.value) < 0 ){
	} else if (!checkRate(changeObject.value)) {
		alert((objectType == "quota" ? "正取" : "備取") + "配額只能輸入正整數!");
		changeObject.value = changeObject.defaultValue;
		pass = false;
		changeObject.focus();
	} else {
		var depts = document.getElementsByName("limitDept");
		var quotas = document.getElementsByName("quota");
		var quotaBases = document.getElementsByName("quotaBase");
		var totalQuota = parseInt(document.getElementById("totalQuota").value);
		var totalWaitingQuota = parseInt(document.getElementById("totalWaitingQuota").value);
		var totalDeptQuota = 0;
		var totalDeptWQuota = 0;
		for (var i = 0; i < depts.length; i++) {
			var dept = depts[i].value;
			var ptr1 = dept.indexOf("=");
			var ptr2 = dept.indexOf(",");
			var orgOu = dept.substring(ptr1 + 1, ptr2);
			var qTextId = "q" + orgOu;
			var wTextId = "w" + orgOu;
			totalDeptQuota = totalDeptQuota + (document.getElementById(qTextId).value == "" ? 0 : parseInt(document.getElementById(qTextId).value));
			totalDeptWQuota = totalDeptWQuota + (document.getElementById(wTextId).value == "" ? 0 : parseInt(document.getElementById(wTextId).value));
		}
		if (totalDeptQuota > totalQuota || totalDeptWQuota > totalWaitingQuota) {
			alert("輸入的配額已經超過 總額，請重新輸入!!");
			changeObject.focus();
			changeObject.value = changeObject.defaultValue;
			pass = false;
		}
	}

	if (pass) {
		changeObject.defaultValue = changeObject.value;
		trainingLimitReCalculate();

	}

}

function trainingLimitCheckTotalQuota(changeObject, objectType) {
	var pass = true;
	if (isNaN(changeObject.value)) {
		alert((objectType == "quota" ? "正取總名額" : "備取總名額") + "必須輸入數字!");
		changeObject.value = changeObject.defaultValue;
		pass = false;
		changeObject.focus();
	//} else if (parseInt(changeObject.value) < 0 ){
	} else if (!checkRate(changeObject.value)) {
		alert((objectType == "quota" ? "正取總名額" : "備取總名額") + "只能輸入正整數!");
		changeObject.value = changeObject.defaultValue;
		pass = false;
		changeObject.focus();
	} else if (document.getElementById("limitType2") != null && document.getElementById("limitType2").checked) {

		var depts = document.getElementsByName("limitDept");
		var quotas = document.getElementsByName("quota");
		var quotaBases = document.getElementsByName("quotaBase");
		var totalQuota = parseInt(document.getElementById("totalQuota").value);
		var totalWaitingQuota = parseInt(document.getElementById("totalWaitingQuota").value);
		var totalDeptQuota = 0;
		var totalDeptWQuota = 0;
		for (var i = 0; i < depts.length; i++) {
			var dept = depts[i].value;
			var ptr1 = dept.indexOf("=");
			var ptr2 = dept.indexOf(",");
			var orgOu = dept.substring(ptr1 + 1, ptr2);
			var qTextId = "q" + orgOu;
			var wTextId = "w" + orgOu;
			totalDeptQuota = totalDeptQuota + (document.getElementById(qTextId).value == "" ? 0 : parseInt(document.getElementById(qTextId).value));
			totalDeptWQuota = totalDeptWQuota + (document.getElementById(wTextId).value == "" ? 0 : parseInt(document.getElementById(wTextId).value));
		}
		if (totalDeptQuota > totalQuota || totalDeptWQuota > totalWaitingQuota) {
			alert("輸入的配額已經超過 總額，請重新輸入!!");
			changeObject.focus();
			changeObject.value = changeObject.defaultValue;
			pass = false;
		}
	}

	if (pass) {
		changeObject.defaultValue = changeObject.value;
	}

}
function trainingLimitReCalculate() {
	var depts = document.getElementsByName("limitDept");
	var totalQuota = parseInt(document.getElementById("totalQuota").value);
	var totalWaitingQuota = parseInt(document.getElementById("totalWaitingQuota").value);
	var divTrainingQuotaRem = document.getElementById("divTrainingQuotaRem");
	var totalDeptQuota = 0;
	var totalDeptWQuota = 0;

	console.log("trainingLimitReCalculate() depts.length..." + depts.length);

	for (var i = 0; i < depts.length; i++) {
		var dept = depts[i].value;
		var ptr1 = dept.indexOf("=");
		var ptr2 = dept.indexOf(",");
		var orgOu = dept.substring(ptr1 + 1, ptr2);
		var qTextId = "q" + orgOu;
		var wTextId = "w" + orgOu;
		totalDeptQuota = totalDeptQuota + (document.getElementById(qTextId).value == "" ? 0 : parseInt(document.getElementById(qTextId).value));
		totalDeptWQuota = totalDeptWQuota + (document.getElementById(wTextId).value == "" ? 0 : parseInt(document.getElementById(wTextId).value));
	}
	totalDeptQuota = totalQuota - totalDeptQuota;
	totalDeptWQuota = totalWaitingQuota - totalDeptWQuota;

	var element = document.getElementById("divTrainingQuotaRemChild");
	element.parentNode.removeChild(element);
	var newdiv = document.createElement("div");
	newdiv.id = "divTrainingQuotaRemChild";
	newdiv.innerHTML = "尚有正取：" + (totalDeptQuota) + "個名額　　　備取：" + (totalDeptWQuota) + "個名額　　　尚未分配";
	divTrainingQuotaRem.appendChild(newdiv);
	if (document.getElementById("notDivideQuota") != undefined) {
		document.getElementById("notDivideQuota").value = totalDeptQuota;
	}
	if (document.getElementById("notDivideWQuota") != undefined) {
		document.getElementById("notDivideWQuota").value = totalDeptWQuota;
	}
	//divTrainingQuotaRem.innerHTML = "";
	//divTrainingQuotaRem.innerHTML = "尚有正取：" + (totalDeptQuota) + "個名額　　　備取：" + (totalDeptWQuota) + "個名額　　　尚未分配";

}
function trainingBranchMainEdit(tcbId) {
	trainingBranchMainShow(tcbId);
}
function trainingBranchDel(tcbId) {
	if (confirm("確定刪除？")) {
		dojo.xhrPost({
			url : "trainingBranchDel.do",
			content : {
				tcbId : tcbId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("成功") == -1) { //刪除失敗顯示訊息
					alert(response);
				}
				trainingBranchMainShow('');
			}
		});
	}
}
//====確定開課====
function trainingSubmit() {
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	if (confirm("確定開課？")) {
		document.getElementById("trainingPreviewSubmitBtn").value = "儲存中...";
		document.getElementById("trainingPreviewPreBtn").disabled = true;
		document.getElementById("trainingPreviewSubmitBtn").disabled = true;
		dojo.xhrPost({
			url : "trainingSubmit.do",
			content : {
				tId : tId
			},
			load : function(response, ioArgs) {
				//alert(response);
				var responseDialog = new dijit.Dialog({
					title : "開課結果",
					content : response,
					style : "font-size:12pt;width: 400px;font-family:微軟正黑體;word-break: break-all"
				});
				responseDialog.show();
				if (response.indexOf("成功") != -1) {
					trainingIngList();
					dojo.xhrPost({
						url : "trainingSend2Subscribe.do",
						content : {
							tId : tId
						},
						load : function(response, ioArgs) {
							//alert(response);
						}
					});
				} else {
					document.getElementById("trainingPreviewSubmitBtn").value = "確定開課";
					document.getElementById("trainingPreviewPreBtn").disabled = false;
					document.getElementById("trainingPreviewSubmitBtn").disabled = false;
				}
			}
		});
	}
}
//====課中作業====
function trainingIngList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingIngList.do", "divTrainingInitBottom");
}
function trainingIngListPage(pageNo) {
	dojoAjaxHref("trainingIngList.do?page=" + pageNo, "divTrainingInitBottom");
}
//====複製已開課程====
function trainingCopy(tcbId,status) {
	dojo.xhrPost({
		url : "trainingCopy.do",
		content : {
			"tcbId" : tcbId,
			"status" : status
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			alert(response.responseStr);
			if (response.success)
				trainingDraftList();
		}
	});
}
//====複製草稿梯次====
function trainingDraftBranchCopy(tcbId, status) {
	dojo.xhrPost({
		url : "trainingCopy.do",
		content : {
			"tcbId" : tcbId,
			"status" : status
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			alert(response.responseStr);
			if (response.success)
				trainingBranchMainEdit(response.newTcbId);
		}
	});
}
//====我的草稿====
function trainingDraftList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingDraftList.do", "divTrainingInitBottom");
}

function trainingDraftListPage(pageNo) {
	dojoAjaxHref("trainingDraftList.do?page=" + pageNo, "divTrainingInitBottom");
}
//====課中作業-基本資料====
function trainingMasterEdit(tId) {
	var param = "tId=" + tId;
	dojoAjaxHref("trainingMasterEdit.do?" + param, "divTrainingInitBottom");
}
function trainingMasterEditSave(tId, classType) {
	var theForm = document.getElementById("trainingMasterForm");
	//var classType = document.getElementById("classType").value;
	if (classType == '' || classType == undefined)
		classType = 0;
	if (theForm.className.value == "") {
		alert("請輸入「課程名稱」。");
		theForm.className.focus();
	} else if (theForm.publishDept.value == "") {
		alert("請輸入「主辦機關/單位」。");
		theForm.publishDept.focus();
	} else if (theForm.attendTimes.value == "") {
		alert("請輸入「應簽到次數」。");
		theForm.attendTimes.focus();
	// }else if(theForm.purpose.value == ""){
	// 	alert("請輸入「課程目的」。");
	// 	theForm.purpose.focus();
	// }else if(theForm.outline.value == ""){
	// 	alert("請輸入「內容簡介」。");
	// 	theForm.outline.focus();
	} else {
		document.getElementById("trainingMasterSaveBtn").value = "儲存中...";
		document.getElementById("trainingMasterSaveBtn").disabled = true;
		document.getElementById("trainingMasterBackBtn").disabled = true;
		dojo.xhrPost({
			url : "trainingMasterSave.do",
			content : {
				itemNo : tId,
				classType : classType
			},
			form : theForm,
			handleAs : "json",
			load : function(response, ioArgs) {
				alert(response.responseStr);
				if (response.responseStr.indexOf("成功") != -1) {
					//trainingIngList();
					document.getElementById("trainingMasterSaveBtn").value = "儲存";
					document.getElementById("trainingMasterSaveBtn").disabled = false;
					document.getElementById("trainingMasterBackBtn").disabled = false;
				}
			}
		});
	}
}
//====課中作業-梯次資料====
function trainingBranchEdit(tcbId) {
	var param = "tcbId=" + tcbId;
	dojoAjaxHref("trainingBranchEdit.do?" + param, "divTrainingInitBottom");
}
//====結訓作業-梯次資料====
function trainingBranchExpireEdit(tcbId) {
	var param = "tcbId=" + tcbId + "&from=expire";
	dojoAjaxHref("trainingBranchEdit.do?" + param, "divTrainingInitBottom");
}
//====課中作業-修改課程名額====
function trainingBranchQuotaEdit(tcbId, from) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	var param = "tcbId=" + tcbId + "&mdyQuota=true&from=" + from;
	dojoAjaxHref("trainingBranchEdit.do?" + param, "divTrainingInitBottom");
}
//====課中作業-下架====
function trainingExpire(tcbId) {
	if (confirm("確定「下架」？")) {
		dojo.xhrPost({
			url : "trainingExpire.do",
			content : {
				"tcbId" : tcbId
			},
			load : function(response, ioArgs) {
				trainingIngList();
			}
		});
	}
}

//====複製我的草稿====
function trainingDraftCopy(isDummy, tcbId) {
	var imgStr = "";
	var dummy = false;
	imgStr = "img" + tcbId;
	if (document.getElementById(imgStr) != null)
		document.getElementById(imgStr).disabled = true;
	if (isDummy == '')
		dummy = true;
	dojo.xhrPost({
		url : "trainingDraftCopy.do",
		content : {
			"tcbId" : tcbId,
			"dummy" : dummy
		},
		load : function(response, ioArgs) {
			alert(response);
			trainingDraftList();
		}
	});
}
//====刪除我的草稿====
function trainingDraftDel(isDummy, tcbId) {
	/*imgStr = "img" + tcbId;
	if (document.getElementById(imgStr) != null)
		document.getElementById(imgStr).disabled = true;*/
	var dummy = false;
	if (isDummy == '')
		dummy = true;
	if (confirm("確定「刪除」？")) {
		dojo.xhrPost({
			url : "trainingDraftDel.do",
			content : {
				"tcbId" : tcbId,
				"dummy" : dummy
			},
			load : function(response, ioArgs) {
				if (response.indexOf("成功") == -1)
					alert(response);
				trainingDraftList();
			}
		});
	}
}
//====未開放線上報名-查看內容====
/*function trainingNoApplyPreview(tId) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	var param = "tId=" + tId + "&act=noApply";
	dojoAjaxHref("trainingPreview.do?" + param, "divTrainingInitBottom");
}*/
//== 新 報名審核  主畫面
function trainingIng4CheckList(tcbId, className) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var param = "tcbId=" + tcbId + "&className=" + encodeURIComponent(className);
	dojoAjaxHref("trainingIng4CheckList.do?" + param, "divTrainingInitBottom");
}
function trainingIng4CheckListPage(pageNo) {
	//var tcbId = document.getElementById("tcbId").value;
	dojoAjaxHref("trainingIng4CheckList.do?page=" + pageNo, "divTrainingInitBottom");
}

//====審核====
function trainingIng4Check(tcbId, className) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	var param = "tcbId=" + tcbId + "&className=" + encodeURIComponent(className);
	dojoAjaxHref("trainingIng4Check.do?" + param, "divTrainingInitBottom");
}
//====審核存檔====
function trainingIng4CheckSave() {
	var theForm = document.getElementById("trainingIng4CheckForm");
	theForm.btnSave.value = "  儲存中  ";
	theForm.btnSave.disabled = true;
	theForm.btnReset.disabled = true;
	theForm.btnBack.disabled = true;
	if (trainingIng4CheckSelectAll(true)) {
		dojo.xhrPost({
			url : "trainingIng4CheckSave.do",
			form : theForm,
			content : {
				isCheckQuota : "Y"
			},
			load : function(response, ioArgs) {
				if (response.indexOf("儲存成功") != -1) {
					alert(response);
					trainingIng4CheckList();
				} else if (response.indexOf("錄取名額檢查") != -1) {
					if (confirm(response + "確定要儲存本次的審核嗎?")) {
						dojo.xhrPost({
							url : "trainingIng4CheckSave.do",
							form : theForm,
							content : {
								isCheckQuota : "N"
							},
							load : function(response, ioArgs) {
								if (response.indexOf("儲存成功") != -1) {
									alert(response);
									trainingIng4CheckList();
								} else {
									alert(response);
									trainingIng4CheckList();
								}

							}
						});

					} else {
						trainingIng4CheckSelectAll(false);
						theForm.btnSave.value = "   儲存   ";
						theForm.btnSave.disabled = false;
						theForm.btnReset.disabled = false;
						theForm.btnBack.disabled = false;
					}
				} else {
					alert(response);
					trainingIng4CheckList();
				}

			}
		});
	}
}

//===審核=== select / unselect all :由於java只能讀取到selected的 option value，所以在送出save之前，必須先將所有的select object的所有option 都變成select
function trainingIng4CheckSelectAll(isSelected) {
	var selects;
	var ouName;
	var selectId;
	var selectFromObject;
	var j = 0;
	var x;
	selects = document.getElementsByTagName("select");
	for (j = 0; j < selects.length; j++) {
		selectId = selects[j].id;
		if (selectId.substring(0, 4) == "selC" || selectId.substring(0, 4) == "selQ" || selectId.substring(0, 4) == "selW" || selectId.substring(0, 4) == "selR") {
			ouName = selectId.substring(4);
			selectFromObject = selects[j];
			for (x = 0; x < selectFromObject.length; x++) {
				if (selectFromObject[x].selected != isSelected) {
					selectFromObject[x].selected = isSelected;
				}
			}
		}
	}
	return true;
}
function getSelectAllOptionValue(selectName) {
	var selectFromObject = document.getElementById(selectName);
	var selectOptionListStr = "";

	for (x = 0; x < selectFromObject.length; x++) {
		selectOptionListStr = (selectOptionListStr == "" ? "" : ",") + selectFromObject[x].value;
	}

}
//===審核===按下 展開/收合 (顯示 或 隱藏 listbox
function expButton(expButton) {
	var ouName = expButton.id.substring(3);
	var divName = "div" + ouName;
	var divObject = document.getElementById(divName);
	var expString = " ＋ ";
	var colString = " － ";

	if (expButton.value == expString) {
		divObject.style.display = "block";
		expButton.value = colString;
	} else {
		divObject.style.display = "none";
		expButton.value = expString;

	}
}

//===審核===左邊選取的項目移到右邊
function left2Right(divToName, selectToName) {
	var selects;
	var ouName;
	var selectId;
	var selectFromObject;
	var selectToObject = document.getElementById(selectToName);
	var divToObject = document.getElementById(divToName);
	var divFromName;
	var divFromObject;
	var divCount;
	var totalCount;
	//var tlqQualifyQuota = document.getElementsByName("tlqQualifyQuota");
	//var tlqWaitingQuota = document.getElementsByName("tlqWaitingQuota");
	var j = 0;
	selects = document.getElementsByTagName("select");
	for (j = 0; j < selects.length; j++) {
		selectId = selects[j].id;
		if (selectId.substring(0, 4) == "selC") {
			ouName = selectId.substring(4);
			selectFromObject = selects[j];
			divCount = removeAllSelectedAndInsert(selectFromObject, selectToObject);
			divFromName = "divC" + ouName;
			divFromObject = document.getElementById(divFromName);
			divFromObject.innerHTML = divFromObject.title + "(" + selectFromObject.length + ")";
		}
	}
	selects = document.getElementsByTagName("select");

	divToObject.innerHTML = divToObject.title + "(" + selectToObject.length + ")";
}

//===審核===正取 備取 互換
function qualifyChange(divFromName, selectFromName, divToName, selectToName) {
	var selectFromObject = document.getElementById(selectFromName);
	var selectToObject = document.getElementById(selectToName);
	var divFromObject = document.getElementById(divFromName);
	var divToObject = document.getElementById(divToName);
	removeAllSelectedAndInsert(selectFromObject, selectToObject);
	divFromObject.innerHTML = divFromObject.title + "(" + selectFromObject.length + ")";
	divToObject.innerHTML = divToObject.title + "(" + selectToObject.length + ")";
}
//==審核==將選取的select option 移到 目的 select object，並且從來源select object刪除所選取的 select option 
function removeAllSelectedAndInsert(selectFromObject, selectToObject) {
	var divCount = 0;
	var selectedIndexArray = new Array();
	var i = 0;
	for (x = 0; x < selectFromObject.length; x++) {
		if (selectFromObject[x].selected) {
			selectedIndexArray[i] = x;
			i++;
			var varItem = new Option(selectFromObject[x].text, selectFromObject[x].value);
			selectToObject.options.add(varItem);
		}
	}
	divCount = selectFromObject.length - i;
	for (i = selectedIndexArray.length - 1; i >= 0; i--) {
		selectFromObject.options.remove(selectedIndexArray[i]);
	}
	return divCount;
}

//==審核==右邊select object 的selected option  移回 該回去的select object 
function right2Left(divFromName, selectFromName) {
	var divCount = 0;
	var selectedIndexArray = new Array();
	var i = 0;
	var selectToName;
	var ouName = "";
	var selectObjectType;
	var selectToObject;
	var selectFromObject = document.getElementById(selectFromName);
	var limitType = document.getElementById("limitType");
	for (x = 0; x < selectFromObject.length; x++) {
		if (selectFromObject[x].selected) {
			selectedIndexArray[i] = x;
			i++;
			var array = selectFromObject[x].value.split("__");
			selectObjectType = array[0];
			ouName = array[1];
			if (limitType.value == "1") { //全府自由報名不指定機關
				ouName = "00000000";
			}
			selectToName = "selC" + ouName;
			selectToObject = document.getElementById(selectToName);
			var varItem = new Option(selectFromObject[x].text, selectFromObject[x].value);
			selectToObject.options.add(varItem);
		}
	}
	divCount = selectFromObject.length - i;
	for (i = selectedIndexArray.length - 1; i >= 0; i--) {
		selectFromObject.options.remove(selectedIndexArray[i]);
	}

	resetAllSelectCount();
}
//==審核==重設，將所有有做過移動的 option 的都移回原本的select object
function trainingIng4CheckReset() {
	//處理 審核正取 select object
	trainingIng4CheckResetSingle('divQualified', 'selQualified', 'optQ');

	//處理 審核備取 select object
	trainingIng4CheckResetSingle('divWQualified', 'selWQualified', 'optW');
	//處理 審核不錄取 select object
	trainingIng4CheckResetSingle('divRQualified', 'selRQualified', 'optR');

	//處理所有 待審的  select object
	var ouName = "";
	var divFromName;
	var selectFromObject;
	var selectId;
	var selects;
	selects = document.getElementsByTagName("select");
	for (j = 0; j < selects.length; j++) {
		selectId = selects[j].id;
		if (selectId.substring(0, 4) == "selC") {
			ouName = selectId.substring(4);
			selectFromObject = selects[j];
			divFromName = "divC" + ouName;
			trainingIng4CheckResetSingle(divFromName, selectFromObject.id, 'optC');
		}
	}

	resetAllSelectCount();
}

function trainingIng4CheckResetSingle(divFromName, selectFromName, selectObjectTypeCurrent) {
	var selectedIndexArray = new Array();
	var i = 0;
	var selectToName;
	var ouName = "";
	var selectObjectType;
	var selectToObject;
	var selectFromObject = document.getElementById(selectFromName);
	var limitType = document.getElementById("limitType");

	//alert("trainingIng4CheckResetSingle divFromName..." + divFromName+ "   selectFromName.." + selectFromName +  "    selectObjectTypeCurrent ..." + selectObjectTypeCurrent);

	for (x = 0; x < selectFromObject.length; x++) {
		var array = selectFromObject[x].value.split("__");
		selectObjectType = array[0];
		if (selectObjectType != selectObjectTypeCurrent) {
			selectedIndexArray[i] = x;
			i++;
			ouName = array[1];
			if (limitType.value == "1") { //全府自由報名不指定機關
				ouName = "00000000";
			}
			if (selectObjectType == "optC") {
				//原本在待審
				selectToName = "selC" + ouName;
			} else if (selectObjectType == "optW") {
				//原本在備取
				selectToName = "selWQualified" ;
			} else if (selectObjectType == "optR") {
				//原本在不錄取
				selectToName = "selRQualified" ;
			} else if (selectObjectType == "optQ") {
				//原本在正取
				selectToName = "selQualified" ;
			}
			selectToObject = document.getElementById(selectToName);
			var varItem = new Option(selectFromObject[x].text, selectFromObject[x].value);
			selectToObject.options.add(varItem);
		}
	}

	//alert("selectedIndexArray.length..." + selectedIndexArray.length);
	for (i = selectedIndexArray.length - 1; i >= 0; i--) {
		selectFromObject.options.remove(selectedIndexArray[i]);
	}


}

//==審核==重新計算並顯示所有的select option count 
function resetAllSelectCount() {
	var selects;
	var ouName;
	var selectId;
	var selectObject;
	var divName;
	var divObject;
	var selectType;
	var j = 0;
	selects = document.getElementsByTagName("select");

	for (j = 0; j < selects.length; j++) {
		selectId = selects[j].id;
		if (selectId.substring(0, 4) == "selC" || selectId.substring(0, 4) == "selQ" || selectId.substring(0, 4) == "selW" || selectId.substring(0, 4) == "selR") {
			selectType = selectId.substring(3, 4);
			ouName = selectId.substring(4);
			selectObject = selects[j];
			divName = "div" + selectType + ouName;
			divObject = document.getElementById(divName);
			divObject.innerHTML = divObject.title + "(" + selectObject.length + ")";
		}
	}

}
//====課中作業-報名審核====
function trainingCheckList(tcbId, className) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	var param = "tcbId=" + tcbId + "&className=" + encodeURIComponent(className);
	dojoAjaxHref("trainingCheckList.do?" + param, "divTrainingInitBottom");
}
function trainingCheckListPage(pageNo) {
	var tcbId = document.getElementById("tcbId").value;
	dojoAjaxHref("trainingCheckList.do?page=" + pageNo + "&tcbId=" + tcbId, "divTrainingInitBottom");
}
function approveCheckAllFun() {
	var checkAppObj = document.getElementsByName("applyApprove");
	var checkRejObj = document.getElementsByName("applyReject");
	for (var i = 0; i < checkAppObj.length; i++) {
		checkAppObj[i].checked = true ;
		checkRejObj[i].disabled = true ;
	}
}
function trainingPartStudyRecordDetail(studentUid, studentType, studentMail, studentName) {
	var param = "studentUid=" + studentUid + "&studentType=" + studentType + "&studentMail=" + studentMail + "&studentName=" + studentName;
	nbgDialogPopup("trainingPartStudyRecordDetail.do?" + param, studentName + "的學習歷程");
}
/*function approveCheckAllFun(){
	var checkAppObj = document.getElementsByName("applyApprove");
	var checkRejObj = document.getElementsByName("applyReject");
	if(document.getElementById("approveCheckAll").checked){
		for (var i = 0; i < checkAppObj.length; i++){
			checkAppObj[i].checked = true ;
			checkRejObj[i].disabled = true ;
			document.getElementById("rejectCheckAll").disabled = true ;
		}
	}else if(!document.getElementById("approveCheckAll").checked) {
		for (var i = 0; i < checkAppObj.length; i++){
			checkAppObj[i].checked = false ;
			checkRejObj[i].disabled = false ;
			document.getElementById("rejectCheckAll").disabled = false ;
		}
	}
}
function rejectCheckAllFun(){
	var checkAppObj = document.getElementsByName("applyApprove");
	var checkRejObj = document.getElementsByName("applyReject");
	if(document.getElementById("rejectCheckAll").checked){
		for (var i = 0; i < checkRejObj.length; i++){
			checkRejObj[i].checked = true ;
			checkAppObj[i].disabled = true ;
			document.getElementById("approveCheckAll").disabled = true ;
		}
	}else if(!document.getElementById("rejectCheckAll").checked) {
		for (var i = 0; i < checkRejObj.length; i++){
			checkRejObj[i].checked = false ;
			checkAppObj[i].disabled = false ;
			document.getElementById("approveCheckAll").disabled = false ;
		}
	}
}*/
function approveCheck(obj) {
	var rejObj = obj.replace("applyApprove", "applyReject");
	if (document.getElementById(obj).checked)
		document.getElementById(rejObj).disabled = true ;
	else if (!document.getElementById(obj).checked)
		document.getElementById(rejObj).disabled = false ;
}
function rejectCheck(obj) {
	var appObj = obj.replace("applyReject", "applyApprove");
	if (document.getElementById(obj).checked)
		document.getElementById(appObj).disabled = true ;
	else if (!document.getElementById(obj).checked)
		document.getElementById(appObj).disabled = false ;
}
//====課中作業-儲存審核結果====
function trainingCheckSave(tcbId, className) {
	var checkAppObj = document.getElementsByName("applyApprove");
	var checkRejObj = document.getElementsByName("applyReject");
	var pass = true;
	for (var i = 0; i < checkAppObj.length; i++) {
		if (checkAppObj[i].checked == false && checkRejObj[i].checked == false) {
			pass = false;
			alert("尚未完成本頁所有學員審核，請重新確認！");
			break;
		}
	}
	if (pass) {
		if (confirm("送出審核後，不可再進行修改，確認送出？")) {
			var theForm = document.getElementById("trainingCheckForm");
			dojo.xhrPost({
				url : "trainingCheckSave.do",
				form : theForm,
				load : function(response, ioArgs) {
					//alert(response);
					//trainingCheckList(tcbId,className);
					trainingIngList();
				}
			});
		}
	}
}
//====結訓作業====
function trainingExpireList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingExpireList.do", "divTrainingInitBottom");
}
function trainingExpireListPage(pageNo) {
	dojoAjaxHref("trainingExpireList.do?page=" + pageNo, "divTrainingInitBottom");
}
//====結訓作業-查看內容====
function trainingHistoryPreview(tId) {
	var param = "tId=" + tId + "&act=noApply";
	dojoAjaxHref("trainingPreview.do?" + param, "divTrainingInitBottom");
}
//====結訓作業-出勤管理====
function trainingShowUpList(tcbId, fromPage) {
	var param = "tcbId=" + tcbId + "&fromPage=" + fromPage;
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingShowUpList.do?" + param, "divTrainingInitBottom");
}
//====出勤管理 多次報到====
function trainingShowUpList2(tcbId, fromPage) {
	var param = "tcbId=" + tcbId + "&fromPage=" + fromPage;
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingShowUpList2.do?" + param, "divTrainingInitBottom");
}
function trainingShowUpList2Page(pageNo) {
	var tcbId = document.getElementById("tcbId").value;
	var fromPage = document.getElementById("fromPage").value;
	dojoAjaxHref("trainingShowUpList2.do?"+ dojo.formToQuery("trainingShowUpForm")+"&page=" + pageNo + "&tcbId=" + tcbId + "&fromPage=" + fromPage , "divTrainingInitBottom");
}
function trainingShowUpListByFilter(tcbId, fromPage, filter) {
	document.getElementById("hiddenFilter").value = filter;
	var param = "tcbId=" + tcbId + "&fromPage=" + fromPage + "&showUpFilter=" + filter;
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingShowUpList.do?" + param, "divTrainingInitBottom");
}
function trainingShowUpSearchList(tcbId) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dijit.byId("divTrainingInitBottom").set("href", "trainingShowUpList.do?" + dojo.formToQuery("trainingShowUpForm"));
}
//====出勤管理 多次報到查詢====
function trainingShowUpSearchList2(tcbId) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dijit.byId("divTrainingInitBottom").set("href", "trainingShowUpList2.do?" + dojo.formToQuery("trainingShowUpForm"));
}
//====出勤管理 多次報到人工報到====
function trainingDigitalMgrSign(tcbId,signConfigId,tsrId) {
	var fromPage = document.getElementById("fromPage").value;
	if (confirm("確定更改為報到？")) {
		dojo.xhrPost({
			url : "trainingDigitalMgrSign.do",
			content : {
				tcbId : tcbId,
				signConfigId : signConfigId,
				tsrId : tsrId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("SUCCESS") != -1) {
					alert("報到成功。");
					trainingShowUpList2(tcbId,fromPage);
					eipDialogPopup('trainingDigitalSignDetail2.do?tsrId='+tsrId+'&tcbId='+tcbId,'報到資訊');
				} else {
					alert("報到失敗，請聯絡系統管理者。");
				}
					
			}
		});
	}
}
//====出勤管理 多次報到人工未報到====
function trainingDigitalMgrSignDel(tcbId,signConfigId,tsrId) {
	var fromPage = document.getElementById("fromPage").value;
	if (confirm("確定更改為未報到？")) {
		dojo.xhrPost({
			url : "trainingDigitalMgrSignDel.do",
			content : {
				tcbId : tcbId,
				signConfigId : signConfigId,
				tsrId : tsrId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("SUCCESS") != -1) {
					alert("更改成未報到成功。");
					trainingShowUpList2(tcbId,fromPage);
					eipDialogPopup('trainingDigitalSignDetail2.do?tsrId='+tsrId+'&tcbId='+tcbId,'報到資訊');
				} else {
					alert("更改失敗，請聯絡系統管理者。");
				}
					
			}
		});
	}
}
//====出勤管理 多次報到全部報到====
function trainingDigitalMgrSignAll(tcbId) {
	var fromPage = document.getElementById("fromPage").value;
	if (confirm("確定將所有學員全部報到？")) {
		dojo.xhrPost({
			url : "trainingDigitalMgrSignAll.do",
			content : {
				tcbId : tcbId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("SUCCESS") != -1) {
					alert("全部報到成功。");
					trainingShowUpList2(tcbId,fromPage);
				} else {
					alert("全部報到失敗，請聯絡系統管理者。");
				}
					
			}
		});
	}
}
function trainingSearchSidAgree(checkStatus) {
	if (!checkStatus) {
		//原狀態是選取
		document.getElementById("studentSearchTarget3").checked = false;
	} else {
		if (confirm("本查詢功能涉及個人資料，僅提供查詢使用，請勿移作他用，以免違反個資法。")) {
			document.getElementById("studentSearchTarget3").checked = true;
		} else {
			document.getElementById("studentSearchTarget3").checked = false;
		}
	}

}
function trainingShowUpListPage(pageNo) {
	var tcbId = document.getElementById("tcbId").value;
	var fromPage = document.getElementById("fromPage").value;
	var hiddenFilter = document.getElementById("hiddenFilter").value;
	dojoAjaxHref("trainingShowUpList.do?"+ dojo.formToQuery("trainingShowUpForm")+"&page=" + pageNo + "&tcbId=" + tcbId + "&fromPage=" + fromPage + "&showUpFilter=" + hiddenFilter, "divTrainingInitBottom");
}
function trainingShowUpSave(tcbId, fromPage) {
	var theForm = document.getElementById("trainingShowUpForm");
	var tsrIds = document.getElementsByName("tsrIds");
	var absentObj = null;
	var pass = true;
	/*
	for (var i = 0; i < tsrIds.length; i++){
		absentObj = "absentHour" + tsrIds[i].value;
		var absentHour = document.getElementById(absentObj).value;
		if(absentHour != ""){
			if(isNaN(absentHour)){
				pass = false;
				alert("請假時數請輸入數字！");
				break;
			}
		}else{
			continue;
		}
	}
	*/
	if (pass) {
		var nowPage = document.getElementById("nowPage").value;
		dojo.xhrPost({
			url : "trainingShowUpSave.do",
			form : theForm,
			content : {
				tcbId : tcbId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("SUCCESS") != -1) {
					alert("儲存成功。");
					//trainingShowUpList(tcbId, fromPage);
					trainingShowUpListPage(nowPage);
				} else if (response.indexOf("errorCode0") != -1)
					alert("儲存失敗，請聯絡系統管理者。");
			}
		});
	}
}
function trainingShowUpSave2(tcbId, fromPage, status) {
	var theForm = document.getElementById("trainingShowUpForm");
	var tsrIds = document.getElementsByName("tsrIds");
	var absentObj = null;
	var pass = true;
	if (pass) {
		dojo.xhrPost({
			url : "trainingShowUpSave2.do",
			form : theForm,
			content : {
				tcbId : tcbId,
				status : status
			},
			load : function(response, ioArgs) {
				if (response.indexOf("SUCCESS") != -1) {
					alert("儲存成功。");
					trainingShowUpList(tcbId, fromPage);
				} else if (response.indexOf("errorCode0") != -1)
					alert("儲存失敗，請聯絡系統管理者。");
			}
		});
	}
}
function trainingShowUpSave3(tcbId, fromPage, status) {
	var theForm = document.getElementById("trainingShowUpForm");
	var tsrIds = document.getElementsByName("tsrIds");
	var absentObj = null;
	var pass = true;
	if (pass) {
		dojo.xhrPost({
			url : "trainingShowUpSave2.do",
			form : theForm,
			content : {
				tcbId : tcbId,
				status : status
			},
			load : function(response, ioArgs) {
				if (response.indexOf("SUCCESS") != -1) {
					alert("儲存成功。");
					trainingShowUpList2(tcbId, fromPage);
				} else if (response.indexOf("errorCode0") != -1)
					alert("儲存失敗，請聯絡系統管理者。");
			}
		});
	}
}
//====結訓作業-出勤管理-違規登錄====
function trainingPointIllegalMain(tcbId, tsrId, studentName, studentUid, studentDeptOu, fromPage, upperFromPage) {
	var param = "tcbId=" + tcbId + "&tsrId=" + tsrId + "&studentName=" + encodeURIComponent(studentName) + "&studentUid=" + studentUid + "&studentDeptOu=" + studentDeptOu + "&fromPage=" + fromPage + "&upperFromPage=" + upperFromPage;
	nbgDialogPopup("trainingPointIllegalMain.do?" + param, "登錄學員違規項目");
}

function trainingPointIllegalSave(tcbId, tsrId, title, fromPage, upperFromPage) {
	var theForm = document.getElementById("trainingPointIllegalEditForm");
	var recordDateValue = document.getElementById("recordDate").value;
	var recordTimeValue = document.getElementById("recordTime").value;
	var trainingDigitalSign = document.getElementById("trainingDigitalSign").value;
	var pass = false;
	if (recordDateValue == "" || recordDateValue == "undefined") {
		alert("請輸入違規日期");

	} else if (recordTimeValue == "" || recordTimeValue == "undefined") {
		alert("請輸入違規時間");

	} else if (!checkRecordDateTime("recordDate", "recordTime", "recordDate")) {

	} else if (getIllegalItemCheckCount(theForm) == 0) {
		alert("請勾選違規項目");

	} else {
		pass = true;
	}

	if (pass) {
		dojo.xhrPost({
			url : "trainingPointIllegalSave.do",
			form : theForm,
			content : {
				tsrId : tsrId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("errorCode0") != -1)
					alert("儲存失敗，請聯絡系統管理者。");
				else if (response.indexOf("SUCCESS") != -1) {
					alert("儲存成功。");
					nbgDialogClose();
					if (fromPage == "trainingShowUpList") {
						if(trainingDigitalSign==0){
							trainingShowUpList(tcbId, upperFromPage);
						}else{
							trainingShowUpList2(tcbId, upperFromPage);
						}
						
					} else {
						trainingIllegalRecordList(tcbId, tsrId, '學員違規記錄', upperFromPage);
					}
				}



			}
		});
	}
}
function getIllegalItemCheckCount(theForm) {
	var counter = 0;
	var checkCount = 0;

	if (theForm.tiIds.length > 0) {
		for (counter == 0; counter < theForm.tiIds.length; counter++) {
			if (theForm.tiIds[counter].checked) {
				checkCount++;
			}
		}
	}
	return checkCount;
}
function trainingIllegalRecordList(tcbId, tsrId, title, fromPage) {
	var param = "tcbId=" + tcbId + "&tsrId=" + tsrId + "&fromPage=" + fromPage;
	if (fromPage == "trainingIng4CheckStudentView") {
		nbgDialogPopup("trainingIllegalRecordList.do?" + param, "違規紀錄");
	} else {
		dojoAjaxHref("trainingIllegalRecordList.do?" + param, "divTrainingInitBottom");
	}
}
function trainingIllegalRecordListPage(pageNo) {
	var tcbId = document.getElementById("tcbId").value;
	var tsrId = document.getElementById("tsrId").value;
	var fromPage = document.getElementById("fromPage").value;
	var param = "tcbId=" + tcbId + "&tsrId=" + tsrId + "&fromPage=" + fromPage + "&page=" + pageNo;
	dojoAjaxHref("trainingIllegalRecordList.do?" + param, "divTrainingInitBottom");
}
function trainingIllegalRecordCancel(tcbId, tsrId, fromPage, tirId, actStudentName, leaveTimeStart, illegalReason) {
	var msg = "一旦取消，該筆違規記錄即無效；確定要取消 " + actStudentName + " " + leaveTimeStart + " " + illegalReason + " 違規記錄嗎? ";
	if (confirm(msg)) {
		dojo.xhrPost({
			url : "trainingIllegalRecordCancel.do",
			content : {
				tirId : tirId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("errorCode0") != -1)
					alert("儲存失敗，請聯絡系統管理者。");
				else if (response.indexOf("SUCCESS") != -1) {
					alert("取消成功。");
					nbgDialogClose();
					//var tcbId = document.getElementById("tcbId").value;
					//var fromPage= document.getElementById("fromPage").value;
					trainingIllegalRecordList(tcbId, tsrId, "學員違規記錄", fromPage);

				}
			}
		});

	}
}

//====結訓作業-出勤管理-請假記錄====
function trainingLeaveList(tcbId, tsrId, title, fromPage, crtUserRole2) {
	var param = "tcbId=" + tcbId + "&tsrId=" + tsrId + "&fromPage=" + fromPage + "&crtUserRole2=" + crtUserRole2;
	dojoAjaxHref("trainingLeaveList.do?" + param, "divTrainingInitBottom");
}
function trainingLeaveListPage(pageNo) {
	var tcbId = document.getElementById("tcbId").value;
	var tsrId = document.getElementById("tsrId").value;
	var fromPage = document.getElementById("fromPage").value;
	var crtUserRole2 = document.getElementById("crtUserRole2").value;
	var param = "tcbId=" + tcbId + "&tsrId=" + tsrId + "&fromPage=" + fromPage + "&page=" + pageNo + "&crtUserRole2=" + crtUserRole2;
	dojoAjaxHref("trainingLeaveList.do?" + param, "divTrainingInitBottom");
}
function trainingLeaveCheck(tcbId, tsrId, fromPage, tlId, actStudentName, leaveTime) {
	var param = "tcbId=" + tcbId + "&tsrId=" + tsrId + "&tlId=" + tlId + "&actStudentName=" + encodeURIComponent(actStudentName) + "&leaveTime=" + encodeURIComponent(leaveTime);
	nbgDialogPopup("trainingLeaveCheck.do?" + param, "學員請假審核");
}
function trainingLeaveViewOnly(tcbId, tsrId, fromPage, tlId, actStudentName, leaveTime) {
	var param = "tcbId=" + tcbId + "&tsrId=" + tsrId + "&tlId=" + tlId + "&actStudentName=" + encodeURIComponent(actStudentName) + "&leaveTime=" + encodeURIComponent(leaveTime) + "&viewOnly=Y";
	nbgDialogPopup("trainingLeaveCheck.do?" + param, "學員請假資料");
}

function trainingLeaveCheckSave(tcbId, tsrId, checkStatus, tlId, actStudentName, leaveTime) {
	var checkOpinion = document.getElementById("checkOpinion").value;
	dojo.xhrPost({
		url : "trainingLeaveCheckSave.do",
		content : {
			checkStatus : checkStatus,
			checkOpinion : checkOpinion,
			tlId : tlId,
			actStudentName : actStudentName,
			leaveTime : leaveTime
		},
		load : function(response, ioArgs) {
			if (response.indexOf("errorCode0") != -1)
				alert("儲存失敗，請聯絡系統管理者。");
			else if (response.indexOf("SUCCESS") != -1) {
				alert("審核儲存成功。");
				nbgDialogClose();
				var tcbId = document.getElementById("tcbId").value;
				var fromPage = document.getElementById("fromPage").value;
				var crtUserRole2 = document.getElementById("crtUserRole2").value;
				trainingLeaveList(tcbId, tsrId, "學員請假記錄", fromPage, crtUserRole2);

			}
		}
	});

}

function trainingLeaveCancel(tcbId, tsrId, fromPage, tlId, actStudentName, leaveTimeStart) {
	var msg = "一旦取消，該筆請假記錄即無效；確定要取消 " + actStudentName + " " + leaveTimeStart + " 請假記錄嗎? ";
	if (confirm(msg)) {
		dojo.xhrPost({
			url : "trainingLeaveCancel.do",
			content : {
				tlId : tlId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("errorCode0") != -1)
					alert("儲存失敗，請聯絡系統管理者。");
				else if (response.indexOf("SUCCESS") != -1) {
					alert("取消成功。");
					nbgDialogClose();
					var tcbId = document.getElementById("tcbId").value;
					var fromPage = document.getElementById("fromPage").value;
					var crtUserRole2 = document.getElementById("crtUserRole2").value;
					trainingLeaveList(tcbId, tsrId, "學員請假記錄", fromPage, crtUserRole2);

				}
			}
		});

	}
}

function trainingLeaveForm(tcbId, tsrId, tlId, leaveSrc, fromPage, upperFromPage) {
	var param = "tcbId=" + tcbId + "&tsrId=" + tsrId + "&tlId=" + tlId + "&leaveSrc=" + leaveSrc + "&fromPage=" + fromPage + "&upperFromPage=" + upperFromPage;
	nbgDialogPopup("trainingLeaveForm.do?" + param, "登錄學員請假資料");
}
function checkLeaveDateTime(leaveDateObjectName, leaveTimeStartObjectObjectName, leaveTimeEndObjectName, onchangeId) {
	//請假日期必須在上課時間範圍
	var leaveDate = document.getElementById(leaveDateObjectName);
	var leaveTimeStart = document.getElementById(leaveTimeStartObjectObjectName);
	var leaveTimeEnd = document.getElementById(leaveTimeEndObjectName);
	var branchStartDate = document.getElementById("branchStartDate").value;
	var branchStartTime = document.getElementById("branchStartTime").value;
	var branchEndDate = document.getElementById("branchEndDate").value;
	var branchEndTime = document.getElementById("branchEndTime").value;
	var leaveDateValue = document.getElementById(leaveDateObjectName).value.replace("undefined", "");
	var leaveTimeStartValue = document.getElementById(leaveTimeStartObjectObjectName).value.replace("undefined", "");
	var leaveTimeEndValue = document.getElementById(leaveTimeEndObjectName).value.replace("undefined", "");

	if (leaveDateValue != "") {
		if (leaveDateValue < branchStartDate || leaveDateValue > branchEndDate) {
			alert("請假日期必須在上課時間的日期範圍內，請重新輸入");
			dijit.byId(onchangeId).reset();
			return false;
		}
		if (leaveTimeStartValue != "" && leaveTimeStartValue != "undefined") {
			if (leaveDateValue + leaveTimeStartValue < branchStartDate + branchStartTime || leaveDateValue + leaveTimeStartValue > branchEndDate + branchEndTime) {
				alert("請假日期+起始時間 必須在上課時間的日期範圍內，請重新輸入");
				dijit.byId(onchangeId).reset();
				return false;
			}

		}
		if (leaveTimeEndValue != "" && leaveTimeEndValue != "undefined") {
			if (leaveDateValue + leaveTimeEndValue < branchStartDate + branchStartTime || leaveDateValue + leaveTimeEndValue > branchEndDate + branchEndTime) {
				alert("請假日期+起始時間 必須在上課時間的日期範圍內，請重新輸入");
				dijit.byId(onchangeId).reset();
				return false;
			}

		}
	}
	return true;
}
//===上傳請假附檔===
function fileUploadForTrainingLeave() {
	if (fileUploadChk()) {
		var arrFilename = document.getElementsByName("filename");
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingFileUpload.do?funcId=training&rtnView=training/trainingLeaveFileUpload",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}

function trainingLeaveFormSave(fromPage) {
	var theForm = document.getElementById("trainingLeaveForm");
	var leaveSrc = theForm.leaveSrc.value;
	var trainingDigitalSign = document.getElementById("trainingDigitalSign")!=null ? document.getElementById("trainingDigitalSign").value : "";
	var pass = false;
	if (dijit.byId("leaveDate") == "" || dijit.byId("leaveDate") == "undefined") {
		alert("請輸入請假日期");

	} else if (dijit.byId("leaveTimeStart") == "" || dijit.byId("leaveTimeStart") == "undefined") {
		alert("請輸入請假起始時間");

	} else if (dijit.byId("leaveTimeEnd") == "" || dijit.byId("leaveTimeEnd") == "undefined") {
		alert("請輸入請假迄止時間");

	} else if (!checkLeaveDateTime("leaveDate", "leaveTimeStart", "leaveTimeEnd", theForm.leaveDate)) {

	} else if (theForm.leaveHours.value == "" || theForm.leaveHours.value == "0") {
		alert("請輸入請假時數");
	} else {
		pass = true;
	}
	if (pass) {
		dojo.xhrPost({
			url : "trainingLeaveFormSave.do",
			form : theForm,
			load : function(response, ioArgs) {
				if (response.indexOf("errorCode0") != -1)
					alert("儲存失敗，請聯絡系統管理者。");
				else if (response.indexOf("SUCCESS") != -1) {
					alert((leaveSrc == "1" ? "請假申請" : "") + "儲存成功" + (leaveSrc == "1" ? "，尚待課程管理者進行審核。" : "。"));
					nbgDialogClose();
					if (fromPage == 'trainingShowUpList') {
						var tcbId = document.getElementById("tcbId").value;
						if(trainingDigitalSign==0){
							trainingShowUpList(tcbId, fromPage);
						}else{
							trainingShowUpList2(tcbId, fromPage);
						}
						
					} else {
						trainingApplyList();
					}
				}
			}
		});
	}
}

//====結訓作業-成績管理====
function trainingScoreList(tcbId) {
	var param = "tcbId=" + tcbId;
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingScoreList.do?" + param, "divTrainingInitBottom");
}
function trainingScoreListPage(pageNo) {
	var tcbId = document.getElementById("tcbId").value;
	var dept = document.getElementById("dept").value;
	var radios = document.getElementsByName('attendStatus');
	var scoreStatus;
	var attendStatus;
	if (document.getElementById('scoreStatus').checked) {
		scoreStatus = 0;
	}else{
		scoreStatus = 1;
	}	
	for (var i = 0, length = radios.length; i < length; i++) {
		if (radios[i].checked) {
		  attendStatus = radios[i].value;
		  break;
		}
	}
	dojoAjaxHref("trainingScoreList.do?page=" + pageNo + "&tcbId=" + tcbId + "&dept=" + dept + "&attendStatus=" + attendStatus+"&scoreStatus="+scoreStatus, "divTrainingInitBottom");
}
function trainingScoreSave(tcbId) {
	var theForm = document.getElementById("trainingScoreForm");
	var tsrIds = document.getElementsByName("tsrIds");
	var scoreObj = null;
	var pass = true;
	for (var i = 0; i < tsrIds.length; i++) {
		score = "score" + tsrIds[i].value;
		var theScore = document.getElementById(score).value;
		if (theScore != "") {
			if (isNaN(theScore)) {
				pass = false;
				alert("請輸入數字！");
				break;
			}
		} else {
			continue;
		}
	}
	if (pass) {
		dojo.xhrPost({
			url : "trainingScoreSave.do",
			form : theForm,
			content : {
				tcbId : tcbId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("SUCCESS") != -1) {
					alert("儲存成功。");
				//trainingScoreList(tcbId);
				} else if (response.indexOf("errorCode0") != -1)
					alert("儲存失敗，請聯絡系統管理者。");
			}
		});
	}
}
function trainingSetAllScore(scoreValue) {
	var tsrIds = document.getElementsByName("tsrIds");
	for (var i = 0; i < tsrIds.length; i++) {
		score = "score" + tsrIds[i].value;
		document.getElementById(score).value = scoreValue;
	}
}
function trainingSignTable(tcbId) {
	var winSignTablePrint = window.open("trainingSignTable.do?tcbId=" + tcbId, "winStationeryPrint", "left=50,top=50,scrollbars=yes,resizable=yes");
	winSignTablePrint.focus();
}
function trainingSignTableExport(tcbId) {
	window.open("trainingSignTableExport.do?tcbId=" + tcbId);
}
function trainingSignTableExportOds(tcbId) {
	window.open("trainingSignTableExport.do?fileType=ods&tcbId=" + tcbId);
}
function trainingBlankSignTable(tcbId) {
	var winSignTablePrint = window.open("trainingBlankSignTable.do?tcbId=" + tcbId, "winStationeryPrint", "left=50,top=50,scrollbars=yes,resizable=yes");
	winSignTablePrint.focus();
}
function trainingBlankSignTableExport(tcbId) {
	window.open("trainingBlankSignTableExport.do?tcbId=" + tcbId);
}
function trainingStudentList(tcbId) {
	var winStudentListPrint = window.open("trainingStudentList.do?tcbId=" + tcbId, "winStationeryPrint", 'left=50,top=50,scrollbars=yes,resizable=yes,width=900,height=800');
	winStudentListPrint.focus();
}
function trainingStudentListExport(tcbId) {
	window.open("trainingStudentListExport.do?tcbId=" + tcbId);
}
function trainingStudentListExportOds(tcbId) {
	window.open("trainingStudentListExport.do?fileType=ods&tcbId=" + tcbId);
}
function trainingCertList(tcbId, testfQualified) {
	var winCertListPrint = window.open("trainingCertList.do?tcbId=" + tcbId + "&testQualified=" + testfQualified, "winStationeryPrint", "left=50,top=50,scrollbars=yes,resizable=yes");
	winCertListPrint.focus();
}
function trainingCertListExport(tcbId, testfQualified) {
	window.open("trainingCertListExport.do?tcbId=" + tcbId + "&testQualified=" + testfQualified);
}
//====學習歷程查詢====
function trainingStudyMgrSearch() {
	//document.getElementById("tdTrainingInitBottom").style.display = "none";
	dojoAjaxHref("trainingStudyMgrSearch.do", "divTrainingInitTop");
}
function trainingStudyMgrSearchList() {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	//document.getElementById("tdTrainingInitBottom").style.display = "block";
	var target1 = document.getElementById("trainingSearchTarget1").checked;
	var target2 = document.getElementById("trainingSearchTarget2").checked;
	var keyword = document.getElementById("keyword");
	dijit.byId("divTrainingInitBottom").set("href", "trainingStudyMgrSearchList.do?" + dojo.formToQuery("trainingStudyMgrSearchForm"));
}
function trainingStudyMgrSearchListPage(pageNo) {
	dojoAjaxHref("trainingStudyMgrSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("trainingStudyMgrSearchForm"), "divTrainingInitBottom");
}
function trainingStudySearchDetail(studentUid, studentType, studentMail, studentName) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	var param = "studentUid=" + studentUid + "&studentType=" + studentType + "&studentMail=" + studentMail + "&studentName=" + encodeURIComponent(studentName);
	dojoAjaxHref("trainingStudyMgrSearchDetail.do?" + param, "divTrainingInitBottom");
}
//====課前問卷====
function trainingQuestionTemplateList(training, tcbId) {
	nbgDialogPopup("questionTemplateList.do?category=" + training + "&tcbId=" + tcbId, "範本庫");
}
// isEmptyQuestionary 是否為空白問卷
function trainingBefVoteEdit(tcbId, isEmptyQuestionary) {
	var questionaryDn = "";
	var radios = document.getElementsByName("templateDn");
	var pass = false;
	if (!isEmptyQuestionary) {
		for (var i = 0; i < radios.length; i++) {
			if (radios[i].checked) {
				questionaryDn = radios[i].value;
				pass = true;
				break;
			}
		}
	}
	if (isEmptyQuestionary || pass) {
		nbgDialogClose();
		if (confirm("確定進入「課前問卷」系統?")) {
			dojo.xhrPost({
				url : "trainingBefVoteEdit.do",
				handleAs : "json",
				content : {
					questionaryDn : questionaryDn,
					tcbId : tcbId,
					isEmptyQuestionary : isEmptyQuestionary
				},
				load : function(response, ioArgs) {
					if (response.responseStr.indexOf("errorCode1") != -1)
						alert("尚有學員「報名審核」未完成，無法編輯課前問卷。");
					else if (response.responseStr.indexOf("errorCode0") != -1)
						alert("儲存失敗，請聯絡系統管理者。");
					else if (response.responseStr.indexOf("SUCCESS") != -1) {
						alert(response.msg);
						questionaryIndex2(true, 1);
					}
				}
			});
		}
	} else {
		alert("請選擇範本");
	}
}

//====課後問卷====
function trainingAftVoteEdit(tcbId, isEmptyQuestionary, tId) {
	var questionaryDn = "";
	var radios = document.getElementsByName("templateDn");
	var pass = false;
	if (!isEmptyQuestionary) {
		for (var i = 0; i < radios.length; i++) {
			if (radios[i].checked) {
				questionaryDn = radios[i].value;
				pass = true;
				break;
			}
		}
	}
	if (isEmptyQuestionary || pass) {
		nbgDialogClose();
		if (confirm("確定進入「課後問卷」系統?")) {
			dojo.xhrPost({
				url : "trainingAftVoteEdit.do",
				handleAs : "json",
				content : {
					questionaryDn : questionaryDn,
					tcbId : tcbId,
					isEmptyQuestionary : isEmptyQuestionary
				},
				load : function(response, ioArgs) {
					if (response.responseStr.indexOf("errorCode0") != -1)
						alert("儲存失敗，請聯絡系統管理者。");
					else if (response.responseStr.indexOf("errorCode1") != -1)
						alert("此課程沒有正取學員名單，無法發布課後問卷");
					else if (response.responseStr.indexOf("SUCCESS") != -1) {
						alert(response.msg);
						questionaryIndex2(true, 1);
					}
				}
			});
		}
	} else {
		alert("請選擇範本");
	}
}
// 課前課後，問卷已經存在，直接跳過範本頁
function alreadyExistQuestionary(tcbId, url) {
	if (confirm("確定進入「問卷投票」系統?")) {
		dojo.xhrPost({
			url : url + ".do",
			handleAs : "json",
			content : {
				tcbId : tcbId,
			},
			load : function(response, ioArgs) {
				if (response.responseStr.indexOf("errorCode1") != -1)
					alert("尚有學員「報名審核」未完成，無法編輯課前問卷。");
				else if (response.responseStr.indexOf("errorCode0") != -1)
					alert("儲存失敗，請聯絡系統管理者。");
				else if (response.responseStr.indexOf("SUCCESS") != -1) {
					alert(response.msg);
					questionaryIndex2(true, 1);
				}
			}
		});
	}
}

//==== 測驗 ====
function trainingTestVoteEdit(tcbId, isEmptyQuestionary, tId) {
	var questionaryDn = "";
	var radios = document.getElementsByName("templateDn");
	var pass = false;
	if (!isEmptyQuestionary) {
		for (var i = 0; i < radios.length; i++) {
			if (radios[i].checked) {
				questionaryDn = radios[i].value;
				pass = true;
				break;
			}
		}
	}
	if (isEmptyQuestionary || pass) {
		nbgDialogClose();
		if (confirm("確定進入「測驗」系統?")) {
			dojo.xhrPost({
				url : "trainingTestVoteEdit.do",
				handleAs : "json",
				content : {
					questionaryDn : questionaryDn,
					tcbId : tcbId,
					isEmptyQuestionary : isEmptyQuestionary
				},
				load : function(response, ioArgs) {
					if (response.responseStr.indexOf("errorCode0") != -1)
						alert("儲存失敗，請聯絡系統管理者。");
					else if (response.responseStr.indexOf("errorCode1") != -1)
						alert("此課程沒有正取學員名單，無法發布測驗");
					else if (response.responseStr.indexOf("SUCCESS") != -1) {
						alert(response.msg);
						questionaryIndex2(true, 1);
					}
				}
			});
		}
	} else {
		alert("請選擇範本");
	}
}


// function questionaryIndex2(type) {
// 	//====type:QUES(問卷);ACT(活動)========
// 	questionaryInit(type);
// }
function questionaryIndex2(is_mgr, type) {
	//====type:QUES(問卷);ACT(活動)========
	dojoAjaxHref("questionaryIndex.do?sMgr=" + is_mgr + "&type=" + type + "&init=1");
	destroyDojoObject("divQuestionaryContent");
	destroyDojoObject("divQuestionaryTemp");
}

//各機關課程管理-List
function trainingOrgClassList(userRole, govOrgOu) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingOrgClassList.do?userRole=" + userRole + "&govOrgOu=" + govOrgOu, "divTrainingInitBottom");
}


function get_radio_value(asRBButton, InitialValue) {
	var sRetVal = InitialValue;
	var rbObject = document.getElementsByName(asRBButton);
	for (var i = 0; i < rbObject.length; i++) {
		if (rbObject[i].checked) {
			sRetVal = rbObject[i].value;
		}
	}
	return sRetVal;
}
function get_checkbox_count(obj) {
	var result = 0;
	var rbObject = document.getElementsByName(obj);
	for (var i = 0; i < rbObject.length; i++) {
		if (rbObject[i].checked) {
			result++;
		}
	}
	return result;
}
function trainingLimitQuotaPopup() {
	//課程梯次 機關名額 設定
	var theForm = document.getElementById("trainingClassBranchMainForm");
	var totalQuota = theForm.totalQuota.value;
	var totalWaitingQuota = theForm.totalWaitingQuota.value;

	nbgDialogPopup('trainingLimitQuotaPopup.do?excuteFunction=trainingLimitQuotaClose&totalQuota=' + totalQuota + '&totalWaitingQuota=' + totalWaitingQuota, '機關名額設定');
}



//各機關課程管理-管理
function trainingOrgClass4PersonalList(publishUid) {
	dojoAjaxHref("trainingOrgClass4PersonalList.do?publishUid=" + publishUid, "divTrainingInitBottom");
}

function trainingOrgClassTransferPop(id) {
	document.getElementById("tcId").value = id;
	eipDialogPopup('orgtreeBox.do?box=dialog&excuteFunction=trainingOrgClassTransfer', '選擇對象');
}
function trainingOrgClassTransfer(userType, userName, userDn) {
	console.log("userDn = " + userDn);
	if (userType == "OU" || userType == "GROUP") {

		alert("抱歉！操作錯誤，對象請選擇使用者。");
	} else {
		var id = document.getElementById("tcId").value;

		nbgDialogPopup("trainingHandling.do", "課程轉移中");

		dojo.xhrPost({
			url : "trainingOrgClassTransfer.do",
			content : {
				id : id,
				userDn : userDn
			},
			load : function(response, ioArgs) {
				if (response.indexOf("errorCode1") != -1) {
					alert("此功能不提供選擇群組，請重新選擇人員。");
					nbgDialogClose();
				} else {
					var param = response.split(":");
					if (param[0] == "0") {
						alert(param[1]);
						nbgDialogClose();

					} else {
						trainingOrgClass4PersonalList(param[1]);
						eipDialogClose();
						nbgDialogClose();
					}
				}

			}
		});
	}
}
//水保用
function trainingOrgClassTransferPop2(id) {
	document.getElementById("tcId").value = id;
	eipDialogPopup('orgtreeBox.do?box=dialog&excuteFunction=trainingOrgClassTransfer2', '選擇對象');
}
function trainingOrgClassTransfer2(userType, userName, userDn) {
	console.log("userDn = " + userDn);
	if (userType == "OU" || userType == "GROUP") {

		alert("抱歉！操作錯誤，對象請選擇使用者。");
	} else {
		var id = document.getElementById("tcId").value;

		nbgDialogPopup("trainingHandling.do", "課程轉移中");

		dojo.xhrPost({
			url : "trainingOrgClassTransfer.do",
			content : {
				id : id,
				userDn : userDn
			},
			load : function(response, ioArgs) {
				if (response.indexOf("errorCode1") != -1) {
					alert("此功能不提供選擇群組，請重新選擇人員。");
					nbgDialogClose();
				} else {
					var param = response.split(":");
					if (param[0] == "0") {
						alert(param[1]);
						nbgDialogClose();

					} else {
						trainingSysMgrClassSearch();
						eipDialogClose();
						nbgDialogClose();
					}
				}

			}
		});
	}
}

//====各機關課程管理-查看課程====
function trainingOrgClassShow(tcId, publishUid) {
	//var param = "tId=" + tcId + "&act=all";
	//dojoAjaxHref("trainingPreview.do?" + param, "divTrainingInitBottom");
	//20190129 can 改
	var param = "tId=" + tcId + "&act=all&publishUid=" + publishUid;
	dojoAjaxHref("trainingPreview.do?" + param, "divTrainingInitBottom");
}



//機關管理者設定-選擇機關
function trainingOrgMgrPop() {
	//Lifan 20140515只選擇一二級機關
	//eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingOrgMgrSelected','選擇機關');
	//eipDialogPopup('orgtreeOrgIndex.do?excuteFunction=trainingOrgMgrSelected','選擇機關');
	//20150310 文羽,改新版
	//eipDialogPopup('contactOuTree.do?excuteFunction=trainingOrgMgrSelected&filter=ouLevel=*','選擇機關');
	//eipDialogPopup('contactDialogIndex.do?excuteFunction=trainingOrgMgrSelected&target=ouOnly','選擇對象');
	eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingOrgMgrSelected', '選擇機關');
}
function trainingOrgMgrSelected(orgType, orgName, orgDn) {
	eipDialogClose();
	document.getElementById("selectOuBtn").disabled = true;
	document.getElementById("selectOuBtn").value = "讀取中...";
	dojo.xhrPost({
		url : "trainingOrgMgrShow.do",
		content : {
			orgDn : orgDn,
			orgName : orgName
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if (response.responseStr.indexOf("SUCCESS") != -1) {
				document.getElementById("selectOuBtn").disabled = false;
				document.getElementById("selectOuBtn").value = "請選擇";
				document.getElementById("divOrgName").innerHTML = response.orgName;
				document.getElementById("ou").value = response.trainingOuDn;
				document.getElementById("divOrgName").style.display = "block";
				document.getElementById("divOrgMgr").style.display = "block";
				document.getElementById("divOrgMgrAdd").style.display = "block";
				var orgMgrList = response.orgMgrList;
				var html = [];
				var htmlStr = "";
				for (var i = 0; i < orgMgrList.length; i++) {
					html.push("<span style=\"white-space:nowrap\">");
					html.push("<img src=\"images/tree/person_on.gif\"/>");
					html.push(orgMgrList[i].givenName);
					html.push(includeMgrDeleteHtml(orgMgrList[i].dn, "divOrgMgr", orgMgrList[i].givenName, "trainingOrgMgrDel"));
					html.push("<input type=\"hidden\" name=\"members\" value=\""
						+ orgMgrList[i].dn + "\">");
					html.push("<br>");
					html.push("</span>");
				}
				htmlStr = html.join("|");
				htmlStr = htmlStr.replace(/\|/g, ' ');
				var newdiv = document.createElement("div");
				newdiv.innerHTML = htmlStr;
				var container = document.getElementById("divOrgMgr");
				while (container.firstChild) {
					container.removeChild(container.firstChild);
				}
				container.appendChild(newdiv);
			} else if (response.responseStr.indexOf("errorCode1") != -1) {
				document.getElementById("divOrgName").style.display = "none";
				document.getElementById("divOrgMgr").style.display = "none";
				document.getElementById("selectOuBtn").disabled = false;
				document.getElementById("selectOuBtn").value = "請選擇";
				alert("請選擇一或二級機關。");
			} else if (response.responseStr.indexOf("errorCode0") != -1) {
				document.getElementById("divOrgName").style.display = "none";
				document.getElementById("divOrgMgr").style.display = "none";
				document.getElementById("selectOuBtn").disabled = false;
				document.getElementById("selectOuBtn").value = "請選擇";
				alert("系統發生錯誤，錯誤代碼：2");
			}
		}
	});
}

function checkPositiveNumber(changeObject, objectDesc, checkType) {
	var pass = true;
	if (isNaN(changeObject.value)) {
		alert(objectDesc + "必須輸入數字!");
		changeObject.value = changeObject.defaultValue;
		pass = false;
		changeObject.focus();
	} else if (checkType == "GT") {
		if (parseInt(changeObject.value) <= 0) {
			alert(objectDesc + "只能輸入正整數，不可以小於等於0!");
			changeObject.value = changeObject.defaultValue;
			pass = false;
			changeObject.focus();

		}
	} else if (checkType == "GE") {
		if (parseInt(changeObject.value) < 0) {
			alert(objectDesc + "只能輸入0 或 正整數!");
			changeObject.value = changeObject.defaultValue;
			pass = false;
			changeObject.focus();

		}
	} else if (checkType == "GF") {
		if (parseInt(changeObject.value) < -1) {
			alert(objectDesc + "只能輸入-1、0 或 正整數!");
			changeObject.value = changeObject.defaultValue;
			pass = false;
			changeObject.focus();

		}
	}

	if (pass) {
		changeObject.defaultValue = changeObject.value;
	}
	return pass;


}


//====機關名額權重維護====
function trainingOuQuotaList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingOuQuotaList.do", "divTrainingInitBottom");
}
function trainingOuQuotaListPage(pageNo) {
	dojoAjaxHref("trainingOuQuotaList.do?page=" + pageNo, "divTrainingInitBottom");
}
function trainingOuQuotaForm(deptOu) {
	var param = "deptOu=" + deptOu;
	nbgDialogPopup("trainingOuQuotaForm.do?" + param, "機關名額權重編輯");
}
function trainingOuQuotaSave(act) {
	//var param = "deptOu="+deptOu;
	var theForm = document.getElementById("trainingOuQuotaEditForm");
	var ou = theForm.deptOu.value;
	var dn = theForm.deptDn.value;
	var quota = theForm.quota.value;
	//alert("deptOu="+ou);
	if (theForm.quota.value == "") {
		alert("請輸入「權重」。");
		theForm.quota.focus();
	} else {
		dojo.xhrPost({
			url : "trainingOuQuotaSave.do",
			//form: theForm,
			content : {
				ou : ou,
				quota : quota,
				dn : dn,
				act : act
			},
			load : function(response, ioArgs) {
				alert(response);
				nbgDialogClose();
				trainingOuQuotaList();
			}
		});
	}
}
function trainingOuQuotaDel(deptOu, pageNo) {
	if (confirm("確定刪除此機關名額權重資料？")) {
		dojo.xhrPost({
			url : "trainingOuQuotaDel.do",
			content : {
				deptOu : deptOu
			},
			load : function(response, ioArgs) {
				alert(response);
				trainingOuQuotaListPage(pageNo);
			}
		});
	}
}

//機關名額權重維護-選擇機關
function trainingOuQuotaPop() {
	eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingOuQuotaSelected', '選擇機關');
}
function trainingOuQuotaSelected(orgType, orgName, orgDn) {
	eipDialogClose();
	document.getElementById("selectOuBtn").disabled = true;
	document.getElementById("selectOuBtn").value = "讀取中...";
	dojo.xhrPost({
		url : "trainingOuQuotaShow.do",
		content : {
			orgDn : orgDn,
			orgName : orgName
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if (response.responseStr.indexOf("SUCCESS") != -1) {
				document.getElementById("selectOuBtn").disabled = false;
				document.getElementById("selectOuBtn").value = "請選擇";
				document.getElementById("divOrgName").innerHTML = response.orgName;
				document.getElementById("deptOu").value = response.deptOu;
				document.getElementById("deptDn").value = response.trainingOuDn;
				document.getElementById("divOrgName").style.display = "block";
				//document.getElementById("divOrgMgr").style.display = "block";
				//document.getElementById("divOrgMgrAdd").style.display = "block";


			} else if (response.responseStr.indexOf("errorCode1") != -1) {
				document.getElementById("divOrgName").style.display = "none";
				document.getElementById("divOrgMgr").style.display = "none";
				document.getElementById("selectOuBtn").disabled = false;
				document.getElementById("selectOuBtn").value = "請選擇";
				alert("請選擇一或二級機關。");
			} else if (response.responseStr.indexOf("errorCode0") != -1) {
				document.getElementById("divOrgName").style.display = "none";
				document.getElementById("divOrgMgr").style.display = "none";
				document.getElementById("selectOuBtn").disabled = false;
				document.getElementById("selectOuBtn").value = "請選擇";
				alert("系統發生錯誤，錯誤代碼：2");
			}
		}
	});
}



//====機關名額權重維護====
function trainingOuQuotaList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingOuQuotaList.do", "divTrainingInitBottom");
}
function trainingOuQuotaListPage(pageNo) {
	dojoAjaxHref("trainingOuQuotaList.do?page=" + pageNo, "divTrainingInitBottom");
}
function trainingOuQuotaForm(deptOu) {
	var param = "deptOu=" + deptOu;
	nbgDialogPopup("trainingOuQuotaForm.do?" + param, "機關名額權重編輯");
}
function trainingOuQuotaSave(act) {
	//var param = "deptOu="+deptOu;
	var theForm = document.getElementById("trainingOuQuotaEditForm");
	var ou = theForm.deptOu.value;
	var dn = theForm.deptDn.value;
	var quota = theForm.quota.value;
	//alert("deptOu="+ou);
	if (theForm.quota.value == "") {
		alert("請輸入「權重」。");
		theForm.quota.focus();
	} else {
		dojo.xhrPost({
			url : "trainingOuQuotaSave.do",
			//form: theForm,
			content : {
				ou : ou,
				quota : quota,
				dn : dn,
				act : act
			},
			load : function(response, ioArgs) {
				alert(response);
				nbgDialogClose();
				trainingOuQuotaList();
			}
		});
	}
}
function trainingOuQuotaDel(deptOu, pageNo) {
	if (confirm("確定刪除此機關名額權重資料？")) {
		dojo.xhrPost({
			url : "trainingOuQuotaDel.do",
			content : {
				deptOu : deptOu
			},
			load : function(response, ioArgs) {
				alert(response);
				trainingOuQuotaListPage(pageNo);
			}
		});
	}
}

//機關名額權重維護-選擇機關
function trainingOuQuotaPop() {
	eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingOuQuotaSelected', '選擇機關');
}
function trainingOuQuotaSelected(orgType, orgName, orgDn) {
	eipDialogClose();
	document.getElementById("selectOuBtn").disabled = true;
	document.getElementById("selectOuBtn").value = "讀取中...";
	dojo.xhrPost({
		url : "trainingOuQuotaShow.do",
		content : {
			orgDn : orgDn,
			orgName : orgName
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if (response.responseStr.indexOf("SUCCESS") != -1) {
				document.getElementById("selectOuBtn").disabled = false;
				document.getElementById("selectOuBtn").value = "請選擇";
				document.getElementById("divOrgName").innerHTML = response.orgName;
				document.getElementById("deptOu").value = response.deptOu;
				document.getElementById("deptDn").value = response.trainingOuDn;
				document.getElementById("divOrgName").style.display = "block";
				//document.getElementById("divOrgMgr").style.display = "block";
				//document.getElementById("divOrgMgrAdd").style.display = "block";


			} else if (response.responseStr.indexOf("errorCode1") != -1) {
				document.getElementById("divOrgName").style.display = "none";
				document.getElementById("divOrgMgr").style.display = "none";
				document.getElementById("selectOuBtn").disabled = false;
				document.getElementById("selectOuBtn").value = "請選擇";
				alert("請選擇一或二級機關。");
			} else if (response.responseStr.indexOf("errorCode0") != -1) {
				document.getElementById("divOrgName").style.display = "none";
				document.getElementById("divOrgMgr").style.display = "none";
				document.getElementById("selectOuBtn").disabled = false;
				document.getElementById("selectOuBtn").value = "請選擇";
				alert("系統發生錯誤，錯誤代碼：2");
			}
		}
	});
}

function checkRecordDateTime(dateObjectName, timeObjectName, onchangeId) {
	//請假日期必須在上課時間範圍
	var dateObject = document.getElementById(dateObjectName);
	var timeObject = document.getElementById(timeObjectName);
	var branchStartDate = document.getElementById("branchStartDate").value;
	var branchStartTime = document.getElementById("branchStartTime").value;
	var branchEndDate = document.getElementById("branchEndDate").value;
	var branchEndTime = document.getElementById("branchEndTime").value;
	var dateObjectValue = document.getElementById(dateObjectName).value.replace("undefined", "");
	var timeObjectValue = document.getElementById(timeObjectName).value.replace("undefined", "");

	if (dateObjectValue != "") {
		if (dateObjectValue < branchStartDate || dateObjectValue > branchEndDate) {
			alert("違規日期必須在上課時間的日期範圍內，請重新輸入");
			dijit.byId(onchangeId).reset();
			return false;
		}
		if (timeObjectValue != "" && timeObjectValue != "undefined") {
			if (dateObjectValue + timeObjectValue < branchStartDate + branchStartTime || dateObjectValue + timeObjectValue > branchEndDate + branchEndTime) {
				alert("違規日期+時間 必須在上課時間的日期範圍內，請重新輸入");
				dijit.byId(onchangeId).reset();
				return false;
			}

		}
	}
	return true;
}
function trainingCertifyExport(tcbId) {
	/*	
		dojo.xhrPost({
			url : "trainingCertifyCheckBefExport.do",
			content :{tcbId:tcbId},
			load : function(response, ioArgs) {
				if (response.indexOf("SUCCESS") == -1)
					alert(response);
				else if(response.indexOf("SUCCESS") != -1){
					window.open("trainingCertifyExport.do?tcbId=" + tcbId);
				}
			}
		});
	*/
	window.open("trainingCertifyExport.do?tcbId=" + tcbId);

}
function trainingTechCertifyExport(tcbId) {
	window.open("trainingTechCertifyExport.do?tcbId=" + tcbId);

}
function trainingCertifyExportForHr(tcbId) {
//	dojo.xhrPost({
//		url : "trainingCertifyCheckBefExport.do",
//		content : {
//			tcbId : tcbId
//		},
//		load : function(response, ioArgs) {
//			if (response.indexOf("SUCCESS") == -1) {
//				alert(response);
//			} else if (response.indexOf("SUCCESS") != -1) {
//				var exportDiv = document.getElementById("exportDiv");
//				exportDiv.innerHTML = "<a href='javascript:trainingCertifyExportLog(" + tcbId + ")'>已匯出(查看記錄)</a>";
//				window.open("trainingCertifyExport.do?tcbId=" + tcbId);
//			}
//		}
//	});
//	var exportDiv = document.getElementById("exportDiv");
//	exportDiv.innerHTML = "<a href='javascript:trainingCertifyExportLog(" + tcbId + ")'>已匯出(查看記錄)</a>";
	window.open("trainingCertifyExport.do?tcbId=" + tcbId);
}
function trainingCertifyExportForHrList(tcbId) {
	dojo.xhrPost({
		url : "trainingCertifyCheckBefExport.do",
		content : {
			tcbId : tcbId
		},
		load : function(response, ioArgs) {
			if (response.indexOf("SUCCESS") == -1) {
				alert(response);
			} else if (response.indexOf("SUCCESS") != -1) {
				var exportDiv = document.getElementById("exportDiv");
				exportDiv.innerHTML = "<a href='javascript:trainingCertifyExportLog(" + tcbId + ")'>已匯出(查看記錄)</a>";
//				window.open("trainingCertifyExport.do?tcbId=" + tcbId);
				window.open("trainingCertifyExportForHrList.do?tcbId=" + tcbId, "winStationeryPrint", 'left=50,top=50,scrollbars=yes,resizable=yes,width=1000,height=800');
				
			}
		}
	});
}
function trainingCertifyCheckBefExport(tcbId) {
	dojo.xhrPost({
		url : "trainingCertifyCheckBefExport.do",
		content : {
			tcbId : tcbId
		},
		load : function(response, ioArgs) {
			if (response.indexOf("SUCCESS") == -1) {
				alert(response);
				return false;
			} else if (response.indexOf("SUCCESS") != -1) {
				return true;
			}
		}
	});
}
function trainingAttendStatusAllClick(curObject, teachTime) {
	var tsrIds = document.getElementsByName("tsrIds");
	var counter = 0;
	if (curObject.checked) {
		for (counter = 0; counter < tsrIds.length; counter++) {
			var absentHourObjectName = "absentHour" + tsrIds[counter].value;
			var certifiedHourObjectName = "certifiedHour" + tsrIds[counter].value;
			var absentHourObject = document.getElementById(absentHourObjectName);
			var certifiedHourObject = document.getElementById(certifiedHourObjectName);
			var attendStatusObjectName = "attendStatus" + tsrIds[counter].value;
			var attendStatusObject = document.getElementsByName(attendStatusObjectName);
			var absentHour = absentHourObject.value;
			if (curObject.id == "showType1All") {
				attendStatusObject[0].checked = true;
				certifiedHourObject.value = teachTime - absentHour;

			} else if (curObject.id == "showType2All") {
				attendStatusObject[1].checked = true;
				certifiedHourObject.value = 0;
			} else {
				attendStatusObject[2].checked = true;
				certifiedHourObject.value = 0;

			}

		}

	}
}
function trainingAttendStatusClick(curObject, tsrId, teachTime, absentHour) {
	var certifiedHourObjectName = "certifiedHour" + tsrId;
	var certifiedHourObject = document.getElementById(certifiedHourObjectName);
	if (curObject.checked) {
		if (curObject.id == "showType1") {
			certifiedHourObject.value = teachTime - absentHour;
		} else if (curObject.id == "showType2") {
			certifiedHourObject.value = 0;
		} else {
			certifiedHourObject.value = 0;

		}

	}
}
//====機關管理者名單====
/*function trainingAdminPersonList() {
	var divTra = document.getElementById("trainingAdminPersonForm"); 
	if(divTra!=null){
		var orgDesc = document.getElementById("orgDesc").value;
		var oulevel = document.getElementById("oulevel").value;
		dojoAjaxHref("trainingAdminPersonList.do?orgDesc="+encodeURIComponent(orgDesc)+"&oulevel="+oulevel, "divTrainingInitBottom");
	}else{
		dojoAjaxHref("trainingAdminPersonList.do", "divTrainingInitBottom");
	}
}
*/
function trainingAdminPersonIndex() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingAdminPersonIndex.do", "divTrainingInitBottom");
}
function trainingAdminPersonList() {
	var divTra = document.getElementById("trainingAdminPersonForm");
	if (divTra != null) {
		var orgDesc = document.getElementById("orgDesc").value;
		var oulevel1 = document.getElementById("oulevel1");
		var oulevel2 = document.getElementById("oulevel2");

		var oulevel = "";
		var oulevel1_var = oulevel1.value;
		var oulevel2_var = oulevel2.value;
		if (oulevel1.checked == true && oulevel2.checked == true) {
			oulevel = "0";
		} else if (oulevel1.checked == true) {
			oulevel = "1";
		} else if (oulevel2.checked == true) {
			oulevel = "2";
		}

		dojoAjaxHref("trainingAdminPersonList.do?orgDesc=" + encodeURIComponent(orgDesc) + "&oulevel=" + oulevel, "divTrainingAdminPersonList");
	} else {
		dojoAjaxHref("trainingAdminPersonList.do?oulevel=-1", "divTrainingAdminPersonList");
	}
}

//管理者名單/機關管理者設定分頁
function trainingAdminPersonListPage(pageNo) {
	var orgDesc = document.getElementById("orgDesc").value;
	//var oulevel = document.getElementById("oulevel").value;
	var oulevel1 = document.getElementById("oulevel1");
	var oulevel2 = document.getElementById("oulevel2");

	var oulevel = "";
	var oulevel1_var = oulevel1.value;
	var oulevel2_var = oulevel2.value;
	if (oulevel1.checked == true && oulevel2.checked == true) {
		oulevel = "0";
	} else if (oulevel1.checked == true) {
		oulevel = "1";
	} else if (oulevel2.checked == true) {
		oulevel = "2";
	}

	dojoAjaxHref("trainingAdminPersonList.do?orgDesc=" + encodeURIComponent(orgDesc) + "&oulevel=" + oulevel + "&page=" + pageNo, "divTrainingAdminPersonList");
}

//報表管理
function trainingReport(userRole) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingReport.do?userRole=" + userRole, "divTrainingInitBottom");
}
//匯出所有機關管理者
function trainingOrgListExport() {
	window.open("trainingOrgListExport.do");
}
//匯出所有機關管理者2
function trainingOrgListExport2(paramCode) {
	window.open("trainingOrgListExport2.do?paramCode=" + paramCode);
}
//課程查詢Pup
function trainingPupClassSearchList() {
	var sdate = document.getElementById("trainingSearchSDatePup").value;
	var edate = document.getElementById("trainingSearchEDatePup").value;
	//var crtUserRole = document.getElementById("crtUserRole").value;
	if (sdate > edate) {
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	} else {
		dijit.byId("divTrainingPupBottom").set("href", "trainingPupClassSearchList.do?" + dojo.formToQuery("trainingPupClassSearchForm"));
	}
}
function trainingPupClassSearchListPage(pageNo) {
	dojoAjaxHref("trainingPupClassSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("trainingPupClassSearchForm"), "divTrainingPupBottom");
}

//課程查詢窗回傳課程資料
function classRtnReport(tcbId, className) {
	var classNameTextSpan = document.getElementById("classNameTextSpan");
	classNameTextSpan.innerHTML = className ;
	document.getElementById("tcbId").value = tcbId;
	eipDialogClose();
}

//系統管理者-LOG查詢
function trainingLogIndex() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingLogIndex.do", "divTrainingInitBottom");
}
//系統管理者-LOG查詢
function trainingLogList() {
	document.getElementById("btnSearch").disabled = true;
	document.getElementById("btnSearch").value = "查詢中，請稍候";
	dojo.xhrPost({
		url : "trainingLogList.do",
		form : "trainingLogForm",
		load : function(response, ioArgs) {
			document.getElementById("btnSearch").value = "查詢";
			document.getElementById("btnSearch").disabled = false;
			document.getElementById("divTrainingLogList").innerHTML = response;
		}
	});
}
function trainingLogPage(pageNo) {
	dojo.xhrPost({
		url : "trainingLogList.do",
		form : "trainingLogForm",
		content : {
			page : pageNo
		},
		load : function(response, ioArgs) {
			document.getElementById("divTrainingLogList").innerHTML = response;
		}
	});
}
//機關管理者的審核畫面
function trainingIng4CheckListOrg(tcbId, className) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	var param = "tcbId=" + tcbId + "&className=" + encodeURIComponent(className); //+"&roleType=orgMgr";
	dojoAjaxHref("trainingIng4CheckListOrg.do?" + param, "divTrainingInitBottom");
}

function trainingIng4CheckListOrgPage(pageNo) {
	//var tcbId = document.getElementById("tcbId").value;
	dojoAjaxHref("trainingIng4CheckListOrg.do?page=" + pageNo, "divTrainingInitBottom");
}

//====審核====
function trainingIng4CheckOrg(tcbId, className) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	var param = "tcbId=" + tcbId + "&className=" + encodeURIComponent(className);
	dojoAjaxHref("trainingIng4CheckOrg.do?" + param, "divTrainingInitBottom");
}

//====審核存檔====
function trainingIng4CheckOrgSave() {
	if (trainingIng4CheckSelectAll(true)) {
		var theForm = document.getElementById("trainingIng4CheckForm");
		theForm.btnSave.value = "  儲存中  ";
		theForm.btnSave.disabled = true;
		theForm.btnReset.disabled = true;
		theForm.btnBack.disabled = true;
		dojo.xhrPost({
			url : "trainingIng4CheckOrgSave.do",
			form : theForm,
			content : {
				isCheckQuota : "Y"
			},
			load : function(response, ioArgs) {
				if (response.indexOf("儲存成功") != -1) {
					alert(response);
					trainingIng4CheckListOrg();
				} else if (response.indexOf("錄取名額檢查") != -1) {
					if (confirm(response + "確定要儲存本次的審核嗎?")) {
						dojo.xhrPost({
							url : "trainingIng4CheckOrgSave.do",
							form : theForm,
							content : {
								isCheckQuota : "N"
							},
							load : function(response, ioArgs) {
								if (response.indexOf("儲存成功") != -1) {
									alert(response);
									trainingIng4CheckListOrg();
								} else {
									alert(response);
									trainingIng4CheckListOrg();
								}

							}
						});

					} else {
						trainingIng4CheckSelectAll(false);
						theForm.btnSave.value = "   儲存   ";
						theForm.btnSave.disabled = false;
						theForm.btnReset.disabled = false;
						theForm.btnBack.disabled = false;
					}
				} else {
					alert(response);
					trainingIng4CheckListOrg();
				}

			}
		});
	}
}

//====報名審核狀況====
function trainingApplyRecordCheckStatus4checkStatus(itemNo, ou, title, checkStatus, applyQualify) {
	var param = "itemNo=" + itemNo + "&ou=" + ou + "&checkStatus=" + checkStatus + "&applyQualify=" + applyQualify;
	nbgDialogPopup("trainingApplyRecordCheckStatus.do?" + param, title);
}
/*function includeDeleteHtml(removeDn, divObj) {
	var html = "<img src=\"images/delete.gif\" onclick=\"deleteMemberInForm(this,'" + removeDn + "','" + divObj + "')\"/>";
	return html;
}
function deleteMemberInForm(obj, removeDn, divObj) {
	obj.parentNode.parentNode.removeChild(obj.parentNode);
}*/
//===匯入對象===
function fileUploadForTrainingApply() {
	if (fileUploadChk()) {
		var arrFilename = document.getElementsByName("filename");
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingFileUpload.do?funcId=training&rtnView=training/trainingApplyFileUpload",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}

//===匯入對象===
function fileUploadForTrainingApply2() {
	if (fileUploadChk()) {
		var arrFilename = document.getElementsByName("filename");
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingFileUpload.do?funcId=training&rtnView=training/trainingApplyFileUpload2",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}


//====課程異動通知的設定div====
function notifyChangeShow() {
	if(document.getElementById("trainingMailTemplate").value == '0'){
		document.getElementById("divNotifyChange").style.display = "block";
	}
}
//====隱藏課程異動通知的設定div====
function notifyChangeNoShow() {
	if(document.getElementById("trainingMailTemplate").value == '0'){
		document.getElementById("divNotifyChange").style.display = "none";
	}
}
//====上傳教材至雲端硬碟====
function trainingUploadMaterial(id) {
	dojo.xhrPost({
		url : "trainingUploadMaterial.do",
		content : {
			id : id
		},
		load : function(response, ioArgs) {
			if (response.indexOf("SUCCESS") != -1) {
				if (confirm("上傳成功，是否轉至需端硬碟?")) {
					efolderMain();
				}
			} else {
				alert("上傳失敗，請聯絡系統管理者。")
			}
		}
	});
}
//====課程簽到主畫面====
function trainingClassSign(tcbId) {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	dojoAjaxHref("trainingClassSign.do?tcbId=" + tcbId, "divTrainingInitTop");
}
//====課程簽到結果====
function trainingClassSignList(tcbId) {
	dijit.byId("divTrainingInitBottom").set("href", "trainingClassSignList.do?tcbId=" + tcbId);
}
//====課程簽到結果(for市民卡)====
function trainingClassSignListForCert(tcbId) {
	dijit.byId("divTrainingInitBottom").set("href", "trainingClassSignListForCert.do?tcbId=" + tcbId);
}
//====課程帳密簽到====
function trainingClassSignByUid(tcbId, apply, formName) {
	dojo.xhrPost({
		url : "trainingClassSignByUid.do",
		form : formName,
		handleAs : "json",
		content : {
			tcbId : tcbId,
			apply : apply
		},
		load : function(response, ioArgs) {
			if (response.responseStr.indexOf("SUCCESS") != -1) {
				//alert(response.displayName+"簽到成功。");
				alert(response.msg);
				trainingClassSignListForCert(tcbId);
			} else if (response.responseStr == "errorCode1") {
				alert("重覆簽到。");
			} else if (response.responseStr == "errorCode2") {
				alert("未在報名名單中。");
			} else if (response.responseStr == "errorCode3") {
				alert("找到多筆報名資料，請洽系統管理者。");
			} else if (response.responseStr == "errorCode4") {
				alert("系統尚未建立您的帳號資料。");
			} else if (response.responseStr == "errorCode5") {
				alert("，找到多筆帳號，請洽系統管理者。");
			} else {
				alert(response.responseStr + "，請使用其他方式簽到，或由管理者補登。");
			}
			document.getElementById("muid").value = "";
			document.getElementById("mpassword").value = "";
			document.getElementById("certId").value = "";
		}
	});
}
//====課程市民卡簽到====
function trainingClassSignByCert(tcbId) {
	var certId = document.getElementById("certId").value;
	if (certId.length == 8) {
		dojo.xhrPost({
			url : "trainingClassSignByCert.do",
			form : "trainingClassSignForm",
			handleAs : "json",
			content : {
				tcbId : tcbId
			},
			load : function(response, ioArgs) {
				if (response.responseStr.indexOf("SUCCESS") != -1) {
					alert(response.displayName + "簽到成功。")
					trainingClassSignList(tcbId);
				} else {
					if (response.responseStr == "errorCode1") {
						alert("重覆簽到。");
					} else if (response.responseStr == "errorCode2") {
						alert("未在報名名單中。");
					} else if (response.responseStr == "errorCode3") {
						alert("找到多筆報名資料，請洽系統管理者。");
					} else if (response.responseStr == "errorCode4") {
						alert("系統尚未建立您的卡號資料，請使用其他方式簽到，或由管理者補登。");
					} else if (response.responseStr == "errorCode5") {
						alert("，找到多筆帳號，請洽系統管理者。");
					} else {
						alert("無法讀取卡片資料，請使用其他方式簽到。" + response.other);
					}
				}
				document.getElementById("muid").value = "";
				document.getElementById("mpassword").value = "";
				document.getElementById("certId").value = "";
				trainingFocusCertId();
			}
		});
	} else return;
}
function trainingFocusCertId() {
	document.getElementById("trainingClassSignForm").certId.focus();
}
//====課程補報簽到主畫面====
function trainingClassApplySign(tcbId) {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	dojoAjaxHref("trainingClassApplySign.do?tcbId=" + tcbId, "divTrainingInitTop");
}
//====課程市民卡補報名+簽到====
function trainingClassApplySignByCert(tcbId) {
	var certId = document.getElementById("certId").value;
	if (certId.length == 8) {
		document.getElementById("divTrainingAlert").style.display = "block";
		document.getElementById("divTrainingSignArea").style.display = "none";
		dojo.xhrPost({
			url : "trainingClassApplySignByCert.do",
			form : "trainingClassApplySignForm",
			handleAs : "json",
			content : {
				tcbId : tcbId
			},
			load : function(response, ioArgs) {
				if (response.responseStr == "SUCCESS") {
					//alert(response.displayName+"補報名及簽到成功。");
					//alert(response.msg);
					trainingClassSignListForCert(tcbId);
				} else {
					if (response.responseStr == "errorCode1") {
						alert("重覆簽到。");
					} else if (response.responseStr == "errorCode2") {
						alert("未在報名名單中。");
					} else if (response.responseStr == "errorCode3") {
						alert("找到多筆報名資料，請洽系統管理者。");
					} else if (response.responseStr == "errorCode4") {
						alert("系統尚未建立您的卡號資料，請使用其他方式補報及簽到。");
					} else if (response.responseStr == "errorCode5") {
						alert("找到多筆帳號，請洽系統管理者。");
					} else if (response.responseStr == "errorCode7") {
						alert("此人已報名過此課程。");
					} else {
						alert("無法讀取卡片資料，請使用其他方式簽到。" + response.other);
					}
				}
				document.getElementById("divTrainingAlert").style.display = "none";
				document.getElementById("divTrainingSignArea").style.display = "block";
				document.getElementById("certId").value = "";
				document.getElementById("trainingClassApplySignForm").certId.focus();
			}
		});
	}
}
//====修改人數====
function trainingBranchQuotaSave(tcbId, from) {
	/*var waitingCheck = document.getElementById("waitingCheck").value;
	if(waitingCheck > 0){
		alert("尚有待審核名單，請先審核完後再修改課程名額。");
		return;
	}*/
	if (document.getElementById("notDivideQuota") != undefined && document.getElementById("notDivideWQuota") != undefined) {
		var notDivideQuota = document.getElementById("notDivideQuota").value; //未分配正取配額
		var notDivideWQuota = document.getElementById("notDivideWQuota").value; //未分配備取配額
		if (notDivideQuota > 0 || notDivideWQuota > 0) {
			alert("尚有正取或備取配額未分配");
			return;
		}
	}
	dojo.xhrPost({
		url : "trainingBranchQuotaSave.do",
		form : "trainingBranchQuotaForm",
		content : {
			tcbId : tcbId
		},
		load : function(response, ioArgs) {
			alert(response);
			if (response.indexOf("成功") != -1) {
				trainingBranchQuotaEdit(tcbId, from);
			}
		}
	});
}
function trainingCitizenCardCheckIn(eipUrl,tcbId) {
	var tcbId = "tcbId=" + tcbId;
	const targetUrl = eipUrl+"/trainingClassSignByQrCode.do?"+tcbId;
    window.open(targetUrl, '_blank');
}

function trainingQrMain(tcbId) {
	var param = "tcbId=" + tcbId;
	eipDialogPopup("trainingQrMain.do?" + param, "課程梯次QRCode");
}
function trainingBeaconDivShow() {
	document.getElementById("trainingBeaconDiv").style.display = "block";
}
function trainingNewLinkInfo() {
	var span = document.createElement("span");
	var now = Date.now();
	span.setAttribute("id", now);

	var trainingLinkDesc = document.createElement("input");
	trainingLinkDesc.setAttribute("type", "text");
	trainingLinkDesc.setAttribute("name", "trainingLinkDesc");
	trainingLinkDesc.setAttribute("id", "trainingLinkDesc");
	trainingLinkDesc.setAttribute("size", "40");

	var descLabel = document.createElement("label");
	descLabel.setAttribute("for", "trainingLinkDesc");
	descLabel.innerHTML = "說明　";

	var delHref = document.createElement("a");
	delHref.setAttribute("href", "javascript:trainingRemoveLinkInfo(" + now + ")");

	var delImg = document.createElement("img");
	delImg.setAttribute("src", "images/delete.gif");

	delHref.appendChild(delImg);
	//<a href="javascript:eipImagesDelete_training('${file.realName}','${file.fileName}','${trainingFilePath}','divTrainingMasterFile')" title="刪除「${file.fileName}」">
	//<img src="images/close.jpg" border="0"></a

	var trainingLinkContent = document.createElement("input");
	trainingLinkContent.setAttribute("type", "text");
	trainingLinkContent.setAttribute("name", "trainingLinkContent");
	trainingLinkContent.setAttribute("size", "80");

	var linkLabel = document.createElement("label");
	linkLabel.setAttribute("for", "trainingLinkContent");
	linkLabel.innerHTML = "網址　";

	/*var uploadBtn = document.createElement("input");
	uploadBtn.setAttribute("type", "button");
	uploadBtn.setAttribute("value", "上傳");*/

	var trainingLinkInfoContainer = document.getElementById("trainingLinkInfoContainer");
	span.appendChild(descLabel);
	span.appendChild(trainingLinkDesc);
	span.appendChild(document.createElement("br"));
	span.appendChild(linkLabel);
	//span.appendChild(uploadBtn);
	span.appendChild(trainingLinkContent);
	span.appendChild(delHref);
	span.appendChild(document.createElement("br"));
	trainingLinkInfoContainer.appendChild(span);
	/*trainingLinkInfoContainer.appendChild(descLabel);
	trainingLinkInfoContainer.appendChild(trainingLinkDesc);
	trainingLinkInfoContainer.appendChild(delHref);
	trainingLinkInfoContainer.appendChild(document.createElement("br"));
	trainingLinkInfoContainer.appendChild(linkLabel);
	trainingLinkInfoContainer.appendChild(trainingLinkContent);
	trainingLinkInfoContainer.appendChild(document.createElement("br"));*/

}
function trainingNewLinkInfo2() {
	var span = document.createElement("span");
	var now = Date.now();
	span.setAttribute("id", now);

	var trainingLinkDesc = document.createElement("input");
	trainingLinkDesc.setAttribute("type", "text");
	trainingLinkDesc.setAttribute("name", "trainingLinkDesc");
	trainingLinkDesc.setAttribute("id", "trainingLinkDesc");
	trainingLinkDesc.setAttribute("size", "40");

	var descLabel = document.createElement("label");
	descLabel.setAttribute("for", "trainingLinkDesc");
	descLabel.innerHTML = "　影音檔說明";

	var delHref = document.createElement("a");
	delHref.setAttribute("href", "javascript:trainingRemoveLinkInfo(" + now + ")");

	var delImg = document.createElement("img");
	delImg.setAttribute("src", "images/delete.gif");

	delHref.appendChild(delImg);

	var trainingLinkContent = document.createElement("input");
	trainingLinkContent.setAttribute("type", "text");
	trainingLinkContent.setAttribute("name", "trainingLinkContent");
	trainingLinkContent.setAttribute("size", "80");

	var linkLabel = document.createElement("label");
	linkLabel.setAttribute("for", "trainingLinkContent");
	linkLabel.innerHTML = "網址　";

	/*<input type="button" value="上傳" onclick="eipDialogPopup('cloudUploadForm.do?funcId=training&uploadFunc=fileUploadForTrainingMaster','上傳附檔');">*/
	var uploadBtn = document.createElement("input");
	uploadBtn.setAttribute("type", "button");
	uploadBtn.setAttribute("value", "上傳影音檔");
	uploadBtn.setAttribute("onclick", "eipDialogPopup('cloudUploadForm.do?funcId=training&uploadFunc=fileUploadForTrainingLink','上傳附檔')");

	var trainingLinkInfoContainer = document.getElementById("divTrainingLinkFile");
	span.appendChild(uploadBtn);
	span.appendChild(descLabel);
	span.appendChild(trainingLinkDesc);
	//span.appendChild(document.createElement("br"));
	//span.appendChild(linkLabel);
	//span.appendChild(trainingLinkContent);
	//span.appendChild(delHref);
	span.appendChild(document.createElement("br"));
	trainingLinkInfoContainer.appendChild(span);

}
function trainingRemoveLinkInfo(id) {
	var obj = document.getElementById(id);
	var container = obj.parentNode;
	container.removeChild(obj);
}
//====講師查詢====
function trainingLecturerSearch() {
	dojoAjaxHref("trainingLecturerSearch.do", "divTrainingInitTop");
}
function trainingLecturerSearchList() {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var sdate = document.getElementById("trainingSearchSDate").value;
	var edate = document.getElementById("trainingSearchEDate").value;
	if (sdate > edate) {
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	} else {
		dijit.byId("divTrainingInitBottom").set("href", "trainingLecturerSearchList.do?" + dojo.formToQuery("trainingLecturerSearchForm"));
	}
}
function trainingLecturerSearchListPage(pageNo) {
	dojoAjaxHref("trainingLecturerSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("trainingLecturerSearchForm"), "divTrainingInitBottom");
}
/*function trainingStudyRecordSearchExport(){
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var sdate = document.getElementById("trainingSearchSDate").value;
	var edate = document.getElementById("trainingSearchEDate").value;
	if(sdate > edate){
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	}else{
		//alert(dojo.formToQuery("trainingStudyRecordSearchForm"));
		window.open("trainingStudyRecordSearchExport.do?" + dojo.formToQuery("trainingStudyRecordSearchForm"));
		//dijit.byId("divTrainingInitBottom").set("href", "trainingStudyRecordSearchExport.do?" + dojo.formToQuery("trainingStudyRecordSearchForm"));
	}
}*/
//====顯示外部人員填寫個資設定div====
function trainingOutPrivateShow() {
	if (document.getElementById("isApply") != undefined && document.getElementById("isApply").checked) {
		alert("本課程需要您同意提供個人資料以登錄終身學習時數，若您不提供請選擇不申請公務人員終身學習時數。");
		document.getElementById("divTrainingOutPrivate").style.display = "block";
	} else {
		if (document.getElementById("techCertifySubject") != undefined && document.getElementById("techCertifySubject").value == '')
			document.getElementById("divTrainingOutPrivate").style.display = "none";
	}
}
//====顯示外部人員填寫個資設定div====
function trainingOutPrivateShowForTechCertify() {
	if (document.getElementById("techCertifySubject") != undefined && document.getElementById("techCertifySubject").value != '') {
		alert("本課程需要您同意提供個人資料以申請技師積分，若您不提供請不用選擇積分科別。");
		document.getElementById("divTrainingOutPrivate").style.display = "block";
	} else if (document.getElementById("isApply2") != undefined && document.getElementById("isApply2").checked)
		document.getElementById("divTrainingOutPrivate").style.display = "none";
}
//====顯示Beacon起迄設定div====
function trainingShowBeaconConfig(selectObject) {
	var value = selectObject.value;
	if (value != "") {
		document.getElementById("divTrainingBeacon").style.display = "block";
	} else
		document.getElementById("divTrainingBeacon").style.display = "none";
}
//====外部人員查看課程資料====
function trainingClassOutsideDetailView(itemNo) {
	//dojoAjaxHref("trainingDetailView.do?itemNo="+itemNo, "divTrainingInitBottom");
	window.location.href = "trainingClassOutsideDetailView.do?itemNo=" + itemNo;
}
//====外部人員查看講師詳細資料====
function trainingClassOutsideLecturerDetail(itemNo) {
	window.location.href = "trainingClassOutsideLecturerDetail.do?itemNo=" + itemNo;
}
//====外部報名回課程列表頁====
function trainingClassOutsideList() {
	window.location.href = "trainingClassOutsideList.do";
}
//====代理報名儲存餐點資料====
function trainingApplyFoodSave() {
	dojo.xhrPost({
		url : "trainingApplyFoodSave.do",
		form : "trainingApplyFoodForm",
		load : function(response, ioArgs) {
			//if (response.indexOf("成功") == -1)
			alert(response);
			nbgDialogClose();
		}
	});
}
//====水保-簽到表====
function trainingSignTableList(tcbId, classType) {
	var param = "tcbId=" + tcbId + "&classType=" + classType;
	nbgDialogPopup("trainingSignTableList.do?tcbId=" + tcbId, "簽到表");
}
function trainingSignTableSwcb(tcbId, ou) {
	var winSignTablePrint = window.open("trainingSignTable.do?tcbId=" + tcbId + "&ou=" + ou, "winStationeryPrint", "width=700,height=450,left=50,top=50,scrollbars=yes,resizable=yes");
	winSignTablePrint.focus();
}
function trainingSignTableExportSwcb(tcbId, ou) {
	window.open("trainingSignTableExport.do?tcbId=" + tcbId + "&ou=" + ou);
}
function trainingSignTableExportOdsSwcb(tcbId, ou) {
	window.open("trainingSignTableExport.do?fileType=ods&tcbId=" + tcbId + "&ou=" + ou);
}
//====水保-人事查課程
function trainingClassSearchForHr() {
	dojoAjaxHref("trainingClassSearchForHr.do", "divTrainingInitTop");
}
function trainingClassSearchListForHr() {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var sdate = document.getElementById("trainingSearchSDate").value;
	var edate = document.getElementById("trainingSearchEDate").value;
	var crtUserRole = document.getElementById("crtUserRole").value;

	if (sdate > edate) {
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	} else {
		dijit.byId("divTrainingInitBottom").set("href", "trainingClassSearchListForHr.do?" + dojo.formToQuery("trainingClassSearchFormForHr"));
	}
}
function trainingClassSearchListForHrPage(pageNo) {
	dojoAjaxHref("trainingClassSearchListForHr.do?page=" + pageNo + "&" + dojo.formToQuery("trainingClassSearchFormForHr"), "divTrainingInitBottom");
}
//新增Beacon
function trainingNewBeaconInfo(referBId) {
	var firstSelect = document.getElementById(referBId);
	var options = firstSelect.innerHTML;
	var span = document.createElement("span");
	var now = Date.now();
	span.setAttribute("id", now);

	var newSelectId = "beaconId" + now;
	var trainingBeaconSelect = document.createElement("select");
	trainingBeaconSelect.id = newSelectId;
	trainingBeaconSelect.name = "beaconId";
	trainingBeaconSelect.innerHTML = options;

	var trainingBeaconInfoContainer = document.getElementById("trainingBeaconInfoContainer");
	span.appendChild(trainingBeaconSelect);


	var delHref = document.createElement("a");
	delHref.setAttribute("href", "javascript:trainingRemoveLinkInfo(" + now + ")");

	var delImg = document.createElement("img");
	delImg.setAttribute("src", "images/delete.gif");
	delHref.appendChild(delImg);
	span.appendChild(delHref);

	trainingBeaconInfoContainer.appendChild(span);

}
function trainingOutsideApplyInfoMain(tcbId) {
	var param = "tcbId=" + tcbId;
	eipDialogPopup("trainingOutsideApplyInfoMain.do?" + param, "內部課程外部報名頁");
}
//====刪除結訓課程====
function trainingExpireClassDel(tcbId) {
	if (confirm("確定「刪除」？")) {
		dojo.xhrPost({
			url : "trainingExpireClassDel.do",
			content : {
				"tcbId" : tcbId
			},
			load : function(response, ioArgs) {
				if (response.indexOf("成功") == -1)
					alert(response);
				trainingExpireList();
			}
		});
	}
}
//====自行事曆點選連結進入教育訓練====
function trainingInitFromCal() {
	nbgDialogClose();
	trainingInit();
}
function changeSameDate(sourceId, targetId) {
	var source = dijit.byId(sourceId).get("value");
	var dojoStartTime = new Date(dijit.byId("startTime").get("value"));

	dijit.byId(targetId).set("value", new Date(source)); //課程結束日期

	var applyStartDate = new Date(source.getTime() - (1000 * 60 * 60 * 24 * 7)); //課程開始日7天前
	dijit.byId("applyStartDate").set("value", applyStartDate);
	dijit.byId("applyStartTime").set("value", new Date(dojoStartTime.getTime()));

	var applyEndDate = new Date(source.getTime() - (1000 * 60 * 60 * 24 * 1)); //課程開始日1天前
	dijit.byId("applyEndDate").set("value", applyEndDate);

	//連動beacon開始、結束日期
	dijit.byId("beaconStartDate").set("value", new Date(source));
	dijit.byId("beaconEndDate").set("value", new Date(source));
}
function changeSameTime(sourceId, targetId) {
	var source = new Date(dijit.byId(sourceId).get("value"));
	//document.getElementById(targetId).value = source;
	dijit.byId(targetId).set("value", new Date(source.getTime()));
}
//===選擇協辦對象=====
function trainingAssistantAdd() {
	var theDns = orgtreeChkAll3();
	if (theDns) {
		eipDialogClose();
		aJaxMemberShow(theDns, "divAssistants", "person");
	}
}
//===格式化日期===
function formatDate(date) {
	var day = date.getDate();
	var month = date.getMonth() + 1;
	var year = date.getFullYear();

	return year + "/" + paddingLeft(month.toString(), 2) + "/" + paddingLeft(day.toString(), 2);
}
function paddingLeft(str, length) {
	if (str.length >= length)
		return str;
	else
		return paddingLeft("0" + str, length);
}
//====查看終身學習時數匯出log====
function trainingCertifyExportLog(tcbId) {
	nbgDialogPopup("trainingCertifyExportLog.do?tcbId=" + tcbId, "匯出記錄");
}
//====修改課程名額欄位檢核====
function trainingMdyQuotaCheck(changeObject, objectType) {
	var pass = true;
	var waitingCheck = document.getElementById("waitingCheck").value;
	var limitType = document.getElementById("limitType").value;
	var totalQualified = document.getElementById("totalQualified").value;
	var totalWQualified = document.getElementById("totalWQualified").value;
	if (waitingCheck > 0) {
		alert("尚有待審核名單，請先審核完後再修改課程名額。");
		pass = false;
		changeObject.focus();
	}
	if (isNaN(changeObject.value)) {
		alert((objectType == "quota" ? "正取總名額" : "備取總名額") + "必須輸入數字!");
		changeObject.value = changeObject.defaultValue;
		pass = false;
		changeObject.focus();
	//} else if (parseInt(changeObject.value) < 0 ){
	} else if (!checkRate(changeObject.value)) {
		alert((objectType == "quota" ? "正取總名額" : "備取總名額") + "只能輸入正整數!");
		changeObject.value = changeObject.defaultValue;
		pass = false;
		changeObject.focus();
	} else if (objectType == 'quota' && parseInt(changeObject.value) < totalQualified) {
		alert("正取總名額輸入配額不可小於已通過正取人數，請重新輸入!");
		changeObject.value = changeObject.defaultValue;
		pass = false;
		changeObject.focus();
	} else if (objectType == 'wquota' && parseInt(changeObject.value) < totalWQualified) {
		alert("備取總名額輸入配額不可小於已通過備取人數，請重新輸入!");
		changeObject.value = changeObject.defaultValue;
		pass = false;
		changeObject.focus();
	} else if (limitType == 2) {
		var depts = document.getElementsByName("limitDept");
		var quotas = document.getElementsByName("quota");
		var quotaBases = document.getElementsByName("quotaBase");
		var totalQuota = parseInt(document.getElementById("totalQuota").value);
		var totalWaitingQuota = parseInt(document.getElementById("totalWaitingQuota").value);
		var totalDeptQuota = 0;
		var totalDeptWQuota = 0;
		for (var i = 0; i < depts.length; i++) {
			var dept = depts[i].value;
			var ptr1 = dept.indexOf("=");
			var ptr2 = dept.indexOf(",");
			var orgOu = dept.substring(ptr1 + 1, ptr2);
			var qTextId = "q" + orgOu;
			var wTextId = "w" + orgOu;
			var oriQTextId = "apply" + qTextId; //已通過正取
			var oriWTextId = "apply" + wTextId; //已通過備取
			console.log(qTextId);
			console.log(document.getElementById(qTextId).value);
			console.log(document.getElementById(oriQTextId).value);
			if (parseInt(document.getElementById(qTextId).value) < parseInt(document.getElementById(oriQTextId).value)) {
				alert("輸入的機關正取配額不可小於已通過正取人數，請重新輸入!");
				pass = false;
				break;
			}
			if (parseInt(document.getElementById(wTextId).value) < parseInt(document.getElementById(oriWTextId).value)) {
				alert("輸入的機關備取配額不可小於已通過備取人數，請重新輸入!");
				pass = false;
				break;
			}
			totalDeptQuota = totalDeptQuota + (document.getElementById(qTextId).value == "" ? 0 : parseInt(document.getElementById(qTextId).value));
			totalDeptWQuota = totalDeptWQuota + (document.getElementById(wTextId).value == "" ? 0 : parseInt(document.getElementById(wTextId).value));
		}
		if (totalDeptQuota > totalQuota || totalDeptWQuota > totalWaitingQuota) {
			alert("輸入的配額已經超過 總額，請重新輸入!!");
			changeObject.focus();
			changeObject.value = changeObject.defaultValue;
			pass = false;
		}
	}

	if (pass) {
		changeObject.defaultValue = changeObject.value;
		if (limitType == 2) {
			trainingLimitReCalculate();
		}
	}

}
//判斷正整數
function checkRate(input) {
	//var re = /^(0|[1-9][0-9]*)$/; //零和非零開頭的數字
	var tmp = input.replace(/[\s　]+/g, "")
	if(tmp == "")
		return true;
	var re = /^[0-9]*[1-9][0-9]*$/; //非零的數字
	if (re.test(input)) {
		return true;
	}
	return false;
}
//匯出(報到後)餐點統計
function trainingFoodTable(tcbId, ou) {
	var winFoodTablePrint = window.open("trainingFoodTable.do?tcbId=" + tcbId + "&ou=" + ou, "winStationeryPrint", "left=50,top=50,scrollbars=yes,resizable=yes");
	winFoodTablePrint.focus();
}
//====水保-(報到後)餐點統計====
function trainingFoodTablePre(tcbId) {
	var param = "tcbId=" + tcbId;
	nbgDialogPopup("trainingFoodTablePre.do?" + param, "餐點統計");
}
//技師科目全選
function trainingCheckAll(obj, cName) {
	var checkboxs = document.getElementsByName(cName);
	for (var i = 0; i < checkboxs.length; i++) {
		checkboxs[i].checked = obj.checked;
	}
}
//====人事匯出終身學習時數前查看名單====
function trainingAfterClassShowupList(itemNo, ou, title) {
	var param = "itemNo=" + itemNo + "&ou=" + ou;
	nbgDialogPopup("trainingAfterClassShowupList.do?" + param, title);
}
function trainingYoutubeClassSearch() {
	dojoAjaxHref("trainingYoutubeClassSearch.do", "divTrainingInitTop");
}
function trainingYoutubeClassSearchList() {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var sdate = document.getElementById("trainingSearchSDate").value;
	var edate = document.getElementById("trainingSearchEDate").value;
	var crtUserRole = document.getElementById("crtUserRole").value;
	//var sortType = document.getElementById("sortType").value;

	if (sdate > edate) {
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	} else {
		dijit.byId("divTrainingInitBottom").set("href", "trainingYoutubeClassSearchList.do?" + dojo.formToQuery("trainingYoutubeClassSearchForm"));
	}
}
function trainingBranchEditPopup(tcbId) {
	var param = "tcbId=" + tcbId + "&from=popup";
	nbgDialogPopup("trainingBranchEdit.do?" + param, "梯次編輯");

}

//========課程類別代碼管理==================
// 導到課程類別代碼管理
function trainingGovCertifyList(dataType) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingGovCertifyList.do?dataType=" + dataType, "divTrainingInitBottom");
}

// 停用/啟用
function trainingGovCertifyTypeStop(categoryCode, stop, dataType) {
	var note = "停用";
	if (stop == "1") {
		note = "啟用";
	}
	if (confirm("確定要" + note + "此項目？")) {
		dojo.xhrPost({
			url : "trainingGovCertifyTypeStop.do",
			content : {
				categoryCode : categoryCode
			},
			load : function(response, ioArgs) {
				alert(response);
				trainingGovCertifyList(dataType);
			}
		});
	}
}

//修改
function trainingGovCertifyForm(categoryCode) {
	nbgDialogPopup("trainingGovCertifyForm.do?categoryCode=" + categoryCode, "修改課程類別名稱");
}

function trainingGovCertifyFormSave(categoryCode, dataType) {
	var theForm = document.getElementById("trainingGovCertifyForm");
	dojo.xhrPost({
		url : "trainingGovCertifyFormSave.do",
		form : theForm,
		content : {
			categoryCode : categoryCode,
			type : "edit"
		},
		load : function(response, ioArgs) {
			alert(response);
			nbgDialogClose();
			trainingGovCertifyList(dataType);
		}
	});
}

//新增
function trainingGovCertifyFormAdd(parentId, dataType, level) {
	nbgDialogPopup("trainingGovCertifyForm.do?parentId=" + parentId + "&dataType=" + dataType + "&level=" + level, "新增課程類別名稱");
}
//新增 修改 後儲存
function trainingGovCertifyFormAddSave(parentId, dataType, level) {
	var theForm = document.getElementById("trainingGovCertifyForm");
	var categoryCode = document.getElementById("categoryCode").value;
	var categoryName = document.getElementById("categoryName").value;
	if (categoryCode == "" || categoryCode == null) {
		alert("請輸入代碼");
	} else if (categoryName == "" || categoryName == null) {
		alert("請輸入名稱");
	} else {
		dojo.xhrPost({
			url : "trainingGovCertifyFormSave.do",
			form : theForm,
			content : {
				parentId : parentId,
				dataType : dataType,
				level : level
			},
			load : function(response, ioArgs) {
				alert(response);
				nbgDialogClose();
				trainingGovCertifyList(dataType);
			}
		});
	}

}

//DataType
function trainingGovCertifyDataType() {
	var dataType = document.getElementById('dataType').value;
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingGovCertifyList.do?dataType=" + dataType, "divTrainingInitBottom");
}

// 設為常用
function trainingGovCertifyCommon(categoryCode, common, dataType) {
	var note = "設為";
	if (common == "1") {
		note = "取消";
	}
	if (confirm("確定要" + note + "常用？")) {
		dojo.xhrPost({
			url : "trainingGovCertifyCommon.do",
			content : {
				categoryCode : categoryCode
			},
			load : function(response, ioArgs) {
				alert(response);
				trainingGovCertifyList(dataType);
			}
		});
	}
}

function getCookie(cookieName) {
	var name = cookieName + "=";
	var ca = document.cookie.split(';');
	for (var i = 0; i < ca.length; i++) {
		var c = ca[i].trim();
		if (c.indexOf(name) == 0) return c.substring(name.length, c.length);
	}
	return "no";
}
//====教材授權管理列表====
function trainingMaterialAuthList(tcbId, fromPage) {
	var param = "tcbId=" + tcbId + "&fromPage=" + fromPage;
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingMaterialAuthList.do?" + param, "divTrainingInitBottom");
}
function trainingMaterialAuthSave(lessonId, obj) {
	var objName = obj.name;
	var objValue = obj.value;
	var fromPage = document.getElementById("fromPage").value;
	var tcbId = document.getElementById("tcbId").value;
	dojo.xhrPost({
		url : "trainingMaterialAuthSave.do",
		content : {
			lessonId : lessonId,
			colName : objName,
			colValue : objValue
		},
		load : function(response, ioArgs) {
			alert(response);
			trainingMaterialAuthList(tcbId, fromPage);
		}
	});
}
//上傳授權書
function fileUploadForTrainingMaterialAuth() {
	var lessonId = document.getElementById("param").value;
	document.getElementById("nowUpload").value = lessonId;
	if (fileUploadChk()) {
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingFileUpload.do?funcId=training&rtnView=training/trainingMaterialAuthFileUpload",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}

//===教材查詢===
function trainingAttachmentList(){
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingAttachmentSearch.do", "divTrainingInitBottom");
}
function trainingAttachmentSearch(pagination) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingAttachmentSearch.do?pagination=" + pagination + "&" + dojo.formToQuery("trainingAttachmentSearchForm"), "divTrainingInitBottom");
}
function trainingAttachmentFormView(id) {
	eipDialogPopup('trainingAttachmentFormView.do?id=' + id, '教材內容');
}

// === 外機關教材 ===
// 外機關教材作業 編輯/新增
function trainingOutClassEdit(id) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	if (id != "undefined") {
		eipDialogClose();
	}
	dojoAjaxHref("trainingOutClassEdit.do?id=" + id, "divTrainingInitBottom");
}
// 外機關教材作業 Update
function trainingOutClassUpdate(id) {
	var outClassForm = document.getElementById("outClassForm");
	if (confirm("確定要儲存?")) {
		formInputEncodeHTML(outClassForm);	//輸入框資料做htmlEncode ex. < --> &lt;
		document.getElementById("trainingOutClassUpdateBtn").disabled = true;
		document.getElementById("trainingOutClassUpdateBtn").innerHTML = "儲存中...";
		dojo.xhrPost({
			url : "trainingOutClassUpdate.do",
			form : outClassForm,
			content : {
				id : id
			},
			load : function(response, ioArgs) {
				alert(response)
				trainingOutClassList();
			}
		});
	}
}
function htmlEncode(text){
	var div = document.createElement('div');
	div.appendChild(document.createTextNode(text));
	return div.innerHTML;
}
function htmlDecode(text){
	var div = document.createElement('div');
	div.innerHTML = text;
	return div.innerText || div.textContent;
}
function formInputEncodeHTML(form){
	var input = form.querySelectorAll("input[type=text],input[type=hidden]");
	var textarea = form.querySelectorAll("textarea");
	for(let i=0; i<input.length; i++){
		input[i].value = htmlEncode(input[i].value);
	}
	for(let i=0; i<textarea.length; i++){
		textarea[i].value = htmlEncode(textarea[i].value);
	}
		
}
// 新增網址欄位
function addURIDesc(divId) {
	var table = document.getElementById(divId);
	var tableRowLength = table.rows.length;
	var tr = table.insertRow(tableRowLength);
	Td = tr.insertCell(0);
	Td.innerHTML += "<input style='width:100%' type='text' name='" + divId + "Desc" + "' placeholder='填入說明' required ><br/>";
	Td.innerHTML += "<input style='width:100%' class='' type='text' name='" + divId + "' placeholder='填入網址' required ><br/>";
	Td.innerHTML += "<input type='button' value='刪除上筆' onclick='delURIDesc(this);' ><br/>";
//	tableRowLength += 1;
//	tr = table.insertRow(tableRowLength);
//	Td = tr.insertCell(0);
//	Td.innerHTML = "<input type='text' name='" + divId + "' placeholder='填入網址' style='width:94%;' >";
}
// 刪除網址欄位
function delURIDesc(e){
	e.parentNode.remove();
}
// 課外教材列表
function trainingOutClassList() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingOutClassSearch.do", "divTrainingInitBottom");
}
// 課外教材搜尋
function trainingOutClassSearch(pagination) {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref("trainingOutClassSearch.do?pagination=" + pagination + "&" + dojo.formToQuery("trainingOutClassSearchForm"), "divTrainingInitBottom");
}
// 顯示教材課程
function trainingOutClassFormView(id) {
	eipDialogPopup('trainingOutClassFormView.do?id=' + id, '教材內容');
}
//設定選擇人員
function trainingOutClassSetPerson(org_type, org_name, org_dn){	
	var organizerUid = org_dn.split(",")[0].split("=")[1];
	document.getElementById("divOrganizer").innerHTML = org_name + "(" + organizerUid + ")";
	dojo.xhrPost({
		url : "trainingSearchShowDept.do",
		handleAs: "json",
		content : {
			organizerUid : organizerUid
		},
		load : function(response, ioArgs) {
			document.getElementById("publishDeptDn").value = response.publishDeptDn;
			document.getElementById("publishDept").value = response.publishDept;
			document.getElementById("divPublishDept").innerHTML = response.publishDept;
			document.getElementById("publishUid").value = organizerUid;
			document.getElementById("publishName").value = org_name;
		}
	});
	eipDialogClose();
}
// 刪除教材課程
function trainingOutClassDel(id) {
	if (confirm("確定要刪除?")) {
		dojo.xhrPost({
			url : "trainingOutClassDel.do",
			content : {
				id : id
			},
			load : function(response, ioArgs) {
				//alert(response)
				eipDialogClose();
				trainingOutClassList();
			}
		});
	}
}
// 外機關-上傳簡章
function fileUploadForTrainingMaster2() {
	if (fileUploadChk()) {
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingOutClassMasterUpload.do?uploadQuota=1000",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}
// 外機關-上傳公文
function fileUploadForTrainingDoc2() {
	if (fileUploadChk()) {
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingOutClassDocUpload.do?uploadQuota=1000",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}
// 外機關-上傳教材檔案
function fileUploadForTextbook() {
	if (fileUploadChk()) {
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingOutClassTextbookUpload.do?uploadQuota=1000",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}
// 外機關-上傳影音
function fileUploadForVideo() {
	if (fileUploadChk()) {
		document.getElementById("uploadBtn").value = "上傳中...";
		document.getElementById("uploadBtn").disabled = true;
		dojo.io.iframe.send({
			form : "uploadForm",
			url : "trainingOutClassVideoUpload.do?uploadQuota=1000",
			handleAs : "html",
			handle : function(response, ioArgs) {}
		});
	}
}

// 下載簡章
function trainingExportWord(trainingClassBranchId, trainingClassId, fileExtension) {
	dojo.xhrPost({
		url : "trainingBriefExportWord.do",
		handleAs: "json",
		content : {
			trainingClassBranchId : trainingClassBranchId,
			//trainingClassId : trainingClassId
			fileExtension : fileExtension
		},
		load : function(response, ioArgs) {
			eipFileDownload(response.fileName, response.fileName, response.filePath );
		}
	});
}
//管理者-課程管理搜尋
function trainingSysMgrClassSearch() {
	dojoAjaxHref("trainingSysMgrClassSearch.do", "divTrainingInitTop");
}
function trainingSysMgrClassSearchList() {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var sdate = document.getElementById("trainingSearchSDate").value;
	var edate = document.getElementById("trainingSearchEDate").value;

	if (sdate > edate) {
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	} else {
		dijit.byId("divTrainingInitBottom").set("href", "trainingSysMgrClassSearchList.do?" + dojo.formToQuery("trainingSysMgrClassSearchForm"));
	}
}
function trainingSysMgrClassSearchListPage(pageNo) {
	dojoAjaxHref("trainingSysMgrClassSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("trainingSysMgrClassSearchForm"), "divTrainingInitBottom");
}
//出勤管理-匯出報表
function trainingShowupListExport(tcbId){
	window.open("trainingReportExport.do?reportType=reportType11&tcbId=" + tcbId + "&" + dojo.formToQuery("trainingShowUpForm"));
}
//補發郵件
function trainingSendMailSearch(tcbId) {
	dojoAjaxHref("trainingSendMailSearch.do?tcbId="+tcbId, "divTrainingInitTop");
}
function trainingSendMailSearchList() {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dijit.byId("divTrainingInitBottom").set("href", "trainingSendMailSearchList.do?" + dojo.formToQuery("trainingSendMailForm"));
}
function trainingSendMailSearchListPage(pageNo) {
	dojoAjaxHref("trainingSendMailSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("trainingSendMailForm"), "divTrainingInitBottom");
}
//checkbox全選
function trainingSendMailSelectAll(obj, cName) {
	var checkboxs = document.getElementsByName(cName);
	for (var i = 0; i < checkboxs.length; i++) {
		checkboxs[i].checked = obj.checked;
	}
}
function trainingSendNotifyMail(tcbId, applyQualifySelect) {
	var theForm = document.getElementById("trainingSendMailListForm");
	var checkboxs = document.getElementsByName("tars");
	if(checkboxs != null || checkboxs != undefined){
		var count = 0;
		for (var i = 0; i < checkboxs.length; i++) {
			if(checkboxs[i].checked)
				count ++;
		}
		if(count == 0){
			alert("請先勾選學員，再點選【補寄通知信】");
			return;
		}
	}
	dojo.xhrPost({
		url : "trainingSendNotifyMail.do",
		handleAs : "json",
		form : theForm,
		content : {
			applyQualifySelect : applyQualifySelect,
			tcbId : tcbId
		},
		load : function(response, ioArgs) {
			if (response.success == "true") {
				alert("補發成功。");
			} else
				alert("補發失敗，請聯絡系統管理者。");
		}
	});
}
//====結訓作業-確認送人事====
function trainingBranchChangeStatus(className, tcbId, paramName, paramValue) {
	var conStr = "確定送交「" + className + "」課程至人事單位匯出終身學習時數？";
	if (confirm(conStr)) {
		dojo.xhrPost({
			url : "trainingBranchChangeStatus.do",
			content : {
				tcbId : tcbId,
				paramName : paramName,
				paramValue : paramValue
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				if (!response.success)
					alert("送交失敗，請聯絡系統管理者。");
				document.getElementById("divEndStatus"+tcbId).innerHTML = "(人事)未匯出";
				//trainingExpireList();
			}
		});
	}
}
function trainingApplyNoticeShow(){
	//document.getElementById("divTrainingApplyNoticeDesc").value = "";
	document.getElementById("divTrainingApplyNoticeDesc").style.display = "block";
}
function trainingTextAreaWordsCheck(name, maxLen) {
	/*var curLength = $("#"+name).val().length;
	if (curLength > maxLen) {
		var num = $("#"+name).val().substr(0, maxLen);
		$("#"+name).val(num);
		alert("超過字數限制，多出的字將被移除！");
	} else {
		$("#"+name).text(maxLen - $("#"+name).val().length);
	}*/
	var curLength = $("#"+name).val().length;
	if (curLength > maxLen) {
		var num = $("#"+name).val().substr(0, maxLen);
		$("#"+name).val(num);
		alert("超過字數限制，多出的字將被移除！");
		return false;
	} else {
		return true;
	}
}
//我的學習歷程NEW歷程查詢-頁數切換
function myPortfolioQueryIndexSearchListPage(pageNo) {
	dojoAjaxHref("myPortfolioQueryIndexSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("myPortfolioQueryIndexSearchForm"), "divMyPortfolioQueryIndexSearchList");
}
//我的學習歷程-學習地圖完成時數課程List
function myPortfolioMapStudyHourClassList(year,classCode){
	var year = encodeURIComponent(year);
	var classCode = encodeURIComponent(classCode);
	eipDialogPopup("myPortfolioMapStudyHourClassList.do?classCode="+classCode+"&year="+year, "課程列表");
}
//我的學習歷程-學習地圖報名LIST
function myPortfolioMapApplyList(classCode,className,classDesc,behaviorPoint,studyHour,memo){
	var name = encodeURI(encodeURI(className));
	var desc = encodeURI(encodeURI(classDesc));
	var behavior = encodeURI(encodeURI(behaviorPoint));
	var hour = encodeURI(encodeURI(studyHour));
	var me = encodeURI(encodeURI(memo));
	eipDialogPopup("myPortfolioMapApplyList.do?classCode="+classCode+"&className="+name+"&classDesc="+desc+"&behaviorPoint="+behavior+"&studyHour="+hour+"&memo="+me , "課程列表");
}
//我的學習歷程-學習地圖訂閱
function learningMapClassSubscribeAdd(mapClassId) {
	var conStr = "確定訂閱此項目？";
	
	if (confirm(conStr)) {
		dojo.xhrPost({
			url : "learningMapClassSubscribeAdd.do",
			content : {
				mapClassId : mapClassId
			},
			load : function(response, ioArgs) {
				if (response=="success"){
					alert("訂閱成功");
					document.getElementById('learningMapClass'+mapClassId).innerHTML='<a href="javascript:learningMapClassSubscribeDel('+mapClassId+')">取消訂閱</a>';
				}else{
					alert("訂閱失敗，請聯絡系統管理者。");
				}
					
			}
		});
	}
}
//我的學習歷程-學習地圖取消訂閱
function learningMapClassSubscribeDel(mapClassId) {
	var conStr = "確定取消訂閱？";
	if (confirm(conStr)) {
		dojo.xhrPost({
			url : "learningMapClassSubscribeDel.do",
			content : {
				mapClassId : mapClassId
			},
			load : function(response, ioArgs) {
				if (response=="success"){
					alert("取消訂閱成功");
					document.getElementById('learningMapClass'+mapClassId).innerHTML='<a href="javascript:learningMapClassSubscribeAdd('+mapClassId+')">訂閱</a>';
				}else{
					alert("取消訂閱失敗，請聯絡系統管理者。");
				}
					
			}
		});
	}
}
//學習歷程瀏覽者-學習歷程查詢
function trainingStudyRecordMgrSearch(){
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "none";
	dojoAjaxHref("trainingStudyRecordMgrSearch.do", "divTrainingInitTop");
}
//學習歷程瀏覽者-學習歷程查詢LIST換頁
function trainingStudyRecordMgrSearchListPage(pageNo) {
	dojoAjaxHref("trainingStudyRecordMgrSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("trainingStudyRecordMgrSearchForm"), "divTrainingStudyRecordMgrSearchList");
}
//學習歷程瀏覽者-學習歷程查詢LIST
function trainingStudyRecordMgrSearchList(){
	document.getElementById("tdTrainingInitBottom").style.display = "none";
	document.getElementById("tdTrainingInitTop").style.display = "block";
	dijit.byId("divTrainingStudyRecordMgrSearchList").set("href", "trainingStudyRecordMgrSearchList.do?" + dojo.formToQuery("trainingStudyRecordMgrSearchForm"));
}

//主管查詢-學習歷程查詢
function trainingStudyRecordMgrSearchSupervisor(){
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "none";
	dojoAjaxHref("trainingStudyRecordMgrSearchSupervisor.do", "divTrainingInitTop");
}
//主管查詢-學習歷程查詢LIST換頁
function trainingStudyRecordMgrSearchListPageSupervisor(pageNo) {
	dojoAjaxHref("trainingStudyRecordMgrSearchListSupervisor.do?page=" + pageNo + "&" + dojo.formToQuery("trainingStudyRecordMgrSearchFormSupervisor"), "divTrainingStudyRecordMgrSearchListSupervisor");
}
//主管查詢-學習歷程查詢LIST
function trainingStudyRecordMgrSearchListSupervisor(){
	document.getElementById("tdTrainingInitBottom").style.display = "none";
	document.getElementById("tdTrainingInitTop").style.display = "block";
	dijit.byId("divTrainingStudyRecordMgrSearchListSupervisor").set("href", "trainingStudyRecordMgrSearchListSupervisor.do?" + dojo.formToQuery("trainingStudyRecordMgrSearchFormSupervisor"));
}
function trainingStudyMgrSearchPop(){
	eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingStudyMgrSearchSelect', '選擇單位')
}
function trainingStudyMgrSearchSelect(orgType, orgName, orgDn) {
	if (orgType != "DEFAULT") {
		eipDialogClose();
		document.getElementById("selectOuBtn").disabled = true;
		document.getElementById("selectOuBtn").value = "讀取中...";
	}
	
	document.getElementById("divOrgName").innerHTML = orgName;
	document.getElementById("selectDept").value = orgDn;
	document.getElementById("divOrgName").style.display = "block";
	if (orgType != "DEFAULT") {
		document.getElementById("selectOuBtn").disabled = false;
		document.getElementById("selectOuBtn").value = "選擇單位";
	}
}
function trainingStudyRecordMgrSearchYearSelect(){
	var selectYear = document.getElementById("selectYear").value;
	var selectYear2 = parseInt(selectYear)+1911;
	document.getElementById("searchSDateBox").value = selectYear2+"/01/01";
	document.getElementById("searchEDateBox").value = selectYear2+"/12/31";
	document.getElementById('searchSDate').value = selectYear2+"/01/01";
	document.getElementById('searchEDate').value = selectYear2+"/12/31";
}
function trainingStudyMgrSearchSelectUser(orgType, orgName, orgDn) {
	if (orgType != "DEFAULT") {
		eipDialogClose();
		document.getElementById("selectNameBtn").disabled = true;
		document.getElementById("selectNameBtn").value = "讀取中...";
	}
	document.getElementById("keyword").value = orgName;
	if (orgType != "DEFAULT") {
		document.getElementById("selectNameBtn").disabled = false;
		document.getElementById("selectNameBtn").value = "選擇人員";
	}
}
// 上傳圖片
function imageUpload(quota){
	eipDialogPopup("fileUploadForm.do?uploadQuota=" + quota + "&jscript=eipFileUpload('trainingImageUpload','" + quota + "')", "上傳圖片");
}
// 刪除圖片
function trainingPicDel(realName, fileName, filePath, divId) {
	var fileImages = document.getElementsByName("filePic");
	var realImages = document.getElementsByName("realPic");
	var htmlTemp = "";
	if (confirm("確定要將檔案刪除？")) {
		dojo.xhrPost({
			url : "trainingPicDel.do",
			content : {
				realName : realName
			},
			load : function(response, ioArgs) {
				for (var i = 0; i < fileImages.length; i ++) {
					if (realName != realImages[i].value) {
						htmlTemp += "<div><a href=\"javascript:eipFileDownload('" + realImages[i].value.escape() + "','" + fileImages[i].value.escape() + "','" + filePath + "')\">" + fileImages[i].value.escape() + "</a> ";
						htmlTemp += "<a href=\"javascript:trainingPicDel('" + realImages[i].value.escape() + "','" + fileImages[i].value.escape() + "','" + filePath + "','" + divId + "','')\" class=\"eipDropIcon eipIcon\" style=\"float:right;\" title=\"刪除「" + fileImages[i].value.escape() + "」\"></a>";
						htmlTemp += "<input type='hidden' name='filePic' value='" + fileImages[i].value.escape() + "'>";
						htmlTemp += "<input type='hidden' name='realPic' value='" + realImages[i].value.escape() + "'>";
						htmlTemp += "<img src='fileView.do?realName=" + realImages[i].value.escape() + "&filePath=" + filePath + "' width='100px' height='100px' alt='' ></div>";
					}
				}
				document.getElementById(divId).innerHTML = htmlTemp;
			}
		});	
	}
}
// show 雲端硬碟
function trainingEfolderFrom(divId, lessonId, fileType){
	eipDialogPopup("trainingEfolderForm.do?divId=" + divId + "&lessonId=" + lessonId
			 + "&fileType=" + fileType, "請選擇附檔");
}
// show 雲端硬碟2
function trainingEfolderFrom2(efolderDn){
	var divId = document.getElementById("divId").value;
	var lessonId = document.getElementById("lessonId").value;
	var fileType = document.getElementById("fileType").value;
	eipDialogPopup("trainingEfolderForm.do?divId=" + divId + "&lessonId=" + lessonId
			+ "&fileType=" + fileType + "&efolderDn=" + efolderDn, "請選擇附檔");
}
// 雲端硬碟copy到eip2-training，並顯示出來，就像檔案上傳後那樣
function trainingEfolderChk(){
	var divId = document.getElementById("divId").value;
	var lessonId = document.getElementById("lessonId").value;
	var fileType = document.getElementById("fileType").value;
	var checkedValue = null; 
	var theForm = document.getElementById("formHtmlEditorEfolder");
//	var inputElements = document.getElementsByName('trainingChkEfolder');
//	for(var i=0; i < inputElements.length; i++){
//	      if(inputElements[i].checked){
//	          checkedValue = inputElements[i].value.split(";");
//	      }
//	}
	dojo.io.iframe.send({
	    url: "trainingCopyFileEfolder.do",
	    form : theForm,
	    handleAs: "html", //response type from the server
	    content : {
	    	divId : divId,
	    	lessonId : lessonId,
	    	fileType : fileType,
		},
	    handle: function(response, ioArgs){

	    }
	});

}

// === 視訊管理者 ===
function trainingVideoOrgMgrList(){
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingVideoOrgMgrList.do", "divTrainingInitBottom");
}
//=== 學習地圖管理者 ===
function trainingMapOrgMgrList(){
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingMapOrgMgrList.do", "divTrainingInitBottom");
}
//=== 學習歷程管理者 ===
function trainingCourseOrgMgrList(){
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingCourseOrgMgrList.do", "divTrainingInitBottom");
}
// 機關管理者2-新增
function trainingOrgMgrAdd2(){
	var theDns = orgtreeChkAll3(); //====程式位於box_oregtree.js=======
	var ou = document.getElementById("ou").value;
	var paramCode = document.getElementById("paramCode").value;
	if (theDns) {
		dojo.xhrPost({
			url : "trainingOrgMgrUpdate.do",
			content : {
				masterDns : theDns,
				ou : ou,
				paramCode : paramCode
			},
			handleAs: "json",
			load : function(response, ioArgs) {
				if(response.success){
					eipDialogClose();
					var trainingTypeMgrList = response.trainingTypeMgrList;
					var html = [];
					var htmlStr = "";
					for (var i = 0; i < trainingTypeMgrList.length; i++) {
						html.push("<span style=\"white-space:nowrap\">");
						html.push("<img src=\"images/tree/person_on.gif\"/>");
						html.push(trainingTypeMgrList[i].userName);
						html.push(includeMgrDeleteHtml2(trainingTypeMgrList[i].id, "divOrgMgr", trainingTypeMgrList[i].userName));
						html.push("<input type=\"hidden\" name=\"members\" value=\""
							+ trainingTypeMgrList[i].id + "\">");
						html.push("<br>");
						html.push("</span>");
					}
					htmlStr = html.join("|");
					htmlStr = htmlStr.replace(/\|/g, ' ');
					var newdiv = document.createElement("div");
					newdiv.innerHTML = htmlStr;
					var container = document.getElementById("divOrgMgr");
					container.appendChild(newdiv);
				}else{
					alert(response.message)
				}	
			}
		});
	}
}
function trainingOrgMgrPop2() {
	eipDialogPopup('orgtreeOuIndex.do?excuteFunction=trainingOrgMgrSelected2', '選擇機關');
}
// 列出該類機關管理者2
function trainingOrgMgrSelected2(orgType, orgName, orgDn){
	eipDialogClose();
	document.getElementById("selectOuBtn").disabled = true;
	document.getElementById("selectOuBtn").value = "讀取中...";
	dojo.xhrPost({
		url : "trainingOrgMgrSearch.do", 
		content : {
			orgName : orgName,
			orgDn : orgDn,
			paramCode : document.getElementById("paramCode").value
		},
		handleAs: "json",
		load : function(response, ioArgs) {
			if(response.success){
				document.getElementById("divOrgName").innerHTML = response.orgName;
				document.getElementById("ou").value = response.trainingOuDn;
				document.getElementById("divOrgName").style.display = "block";
				document.getElementById("divOrgMgr").style.display = "block";
				document.getElementById("divOrgMgrAdd").style.display = "block";
				var trainingTypeMgrList = response.trainingTypeMgrList;
				var html = [];
				var htmlStr = "";
				for (var i = 0; i < trainingTypeMgrList.length; i++) {
					html.push("<span style=\"white-space:nowrap\">");
					html.push("<img src=\"images/tree/person_on.gif\"/>");
					html.push(trainingTypeMgrList[i].userName);
					html.push(includeMgrDeleteHtml2(trainingTypeMgrList[i].id, "divOrgMgr", trainingTypeMgrList[i].userName));
					html.push("<input type=\"hidden\" name=\"members\" value=\""
							+ trainingTypeMgrList[i].id + "\">");
					html.push("<br>");
					html.push("</span>");
				}
				htmlStr = html.join("|");
				htmlStr = htmlStr.replace(/\|/g, ' ');
				var newdiv = document.createElement("div");
				newdiv.innerHTML = htmlStr;
				var container = document.getElementById("divOrgMgr");
				while (container.firstChild) {
					container.removeChild(container.firstChild);
				}
				container.appendChild(newdiv);
			}else{
				if(response.responseStr == "errorCode1"){
					alert("請選擇一、二級機關");
				}else{
					alert("系統錯誤，請聯絡管理員")
				}
			}
			document.getElementById("selectOuBtn").disabled = false;
			document.getElementById("selectOuBtn").value = "請選擇";
		}
	});
}
function includeMgrDeleteHtml2(id, divObj, name) {
	var html = "<img src=\"images/delete.gif\" onclick=\"trainingOrgMgrDel2(this,'" + id + "','" + divObj + "','" + name + "')\"/>";
	return html;
}
//====刪除機關管理者2====
function trainingOrgMgrDel2(obj, id, divObj, name) {
	if (confirm("確定刪除「" + name + "」？")) {
		dojo.xhrPost({
			url : "trainingOrgMgrDel2.do",
			content : {
				id : id
			},
			load : function(response, ioArgs) {
				obj.parentNode.parentNode.removeChild(obj.parentNode);
			}
		});
	}
}
//===設定為視訊課程帶入協辦=====
function trainingIncludeAssistantFromVideoClass(action) {
	var existAssistantObj = document.getElementsByName("memberDns"); //已存在的協辦
	var existAssistants = [];
	for (var j = 0; j < document.getElementsByName("memberDns").length; j++) {
		existAssistants.push(document.getElementsByName("memberDns")[j].value);
	}
	dojo.xhrPost({
		url : "trainingOrgMgrSearch.do", 
		content : {
			paramCode : "video"
		},
		handleAs: "json",
		load : function(response, ioArgs) {
			var trainingTypeMgrList = response.trainingTypeMgrList;
			var theDns = [];
			for (var i = 0; i < trainingTypeMgrList.length; i++) {
				if(existAssistants!= null && $.inArray(trainingTypeMgrList[i].userDn, existAssistants) == -1){
					//console.log(trainingTypeMgrList[i].userDn);
					theDns.push(trainingTypeMgrList[i].userDn);
				}
			}
			//console.log("theDns:"+theDns);
			//console.log("theDns length:"+theDns.length);
			var dnStr = "";
			//alert(theDns.length);
			if(theDns.length > 0){
				dnStr = theDns.join(";");
				aJaxMemberShow(dnStr, "divAssistants", "person");
			}
		}
	});
}

//===新增數位報到開放時間=====
function trainingNewDigitalSign() {
	var span = document.createElement("span");
	var now = Date.now();
	span.setAttribute("id", now);
	span.setAttribute("style", "white-space:nowrap");

	var container = document.getElementById("trainingDigitalSignContainer");
	//var row1 = document.getElementById("spanDigitalSign");
	
	/*var hRowsCounter = $('#hRowsCounter');
	var index = parseInt(hRowsCounter.val()) + 1;
	var newRowId = 'row-' + index;
	var node = dojo.byId("spanDigitalSign");
	var newnode = dojo.clone(node);
	dojo.attr(newnode, "id", "spanDigitalSign"+index);
	container.appendChild(newnode);
	newnode.find('input').each(function() {
        var newId = $(this).attr('id').replace(/[\d]+$/g, index);
        $(this).val('');
        $(this).attr('id', newId)
        $(this).attr('name', newId);
    });
    hRowsCounter.val(index);*/
	// Retrieve the rows counter hidden control
    /*var hRowsCounter = $('#hRowsCounter');

    // Calculate the next row index
    var index = parseInt(hRowsCounter.val()) + 1;

    // Set the new row id
    var newRowId = 'row-' + index;

    // Clone the table row from the previously saved template
	var node = dojo.byId("spanDigitalSign");
	var newRow = dojo.clone(node);
	dojo.attr(newRow, "id", newRowId);
    //var newRow = rowTemplate.clone().attr('id', newRowId);

    // Replace the id of each input control
    newRow.find('input').each(function() {
        var newId = $(this).attr('id').replace(/[\d]+$/g, index);
        $(this).val('');
        $(this).attr('id', newId)
        $(this).attr('name', newId);
    }).end().appendTo('#digitalSignTable');

    // Update the number of rows
    hRowsCounter.val(index);

    // Force a dojo parsing of hte newly created row
    dojo.parser.parse(dojo.byId(newRowId));*/
    
    
	/*var beaconStartDateNode = dojo.byId("beaconStartDate");
	var newBeaconStartDateNode = dojo.clone(beaconStartDateNode);
	dojo.attr(newBeaconStartDateNode, "id", "beaconStartDate"+now);
	span.appendChild(newBeaconStartDateNode);
	container.appendChild(span);*/
	
	/*var node = dojo.byId("spanDigitalSign");
	var newnode = dojo.clone(node);
	dojo.attr(newnode, "id", "spanDigitalSign"+now);
	container.appendChild(newnode);*/
	var trainingDigitalHour = document.getElementById("trainingDigitalHour").value;
	var startDate = dijit.byId("startDate").get("value");
	var startTime = new Date(dijit.byId("startTime").get("value"));
	var endDate = dijit.byId("endDate").get("value");
	var endTime = new Date(dijit.byId("endTime").get("value"));
	//報到開始日
	var objStartId = "beaconStartDate"+now;
	var startDateField = new dijit.form.DateTextBox({
		constraints: { datePattern : "yyyy/MM/dd" }
	    , id: objStartId
	    , name: "beaconStartDate"
	    , style: "width:120px"
	});
	startDateField.set('value', startDate);
	startDateField.placeAt(span);
	//報到開始時間
	var objStartTimeId = "beaconStartTime"+now;
	var startTimeField = new dijit.form.TimeTextBox({
		constraints: { timePattern : "HH:mm", clickableIncrement: "T00:10" }
	    , id: objStartTimeId
	    , name: "beaconStartTime"
	    , style: "width:70px;margin-left:4px"
	    
	});
	startTimeField.set('value', startTime);
	startTimeField.placeAt(span);
	//至
	var label = document.createElement("label");
	label.setAttribute("style", "margin-left:4px");
	label.innerHTML = "至";
	span.appendChild(label);
	
	//報到結束日
	var objEndId = "beaconEndDate"+now;
	var endDateField = new dijit.form.DateTextBox({
		constraints: { datePattern : "yyyy/MM/dd" }
	    , id: objEndId
	    , name: "beaconEndDate"
	    , style: "width:120px;;margin-left:4px"
	});
	endDateField.set('value', endDate);
	endDateField.placeAt(span);
	//報到結束時間
	var objEndTimeId = "beaconEndTime"+now;
	var endTimeField = new dijit.form.TimeTextBox({
		constraints: { timePattern : "HH:mm" , clickableIncrement: "T00:10"}
	    , id: objEndTimeId
	    , name: "beaconEndTime"
	    , style: "width:70px;;margin-left:4px"
	});
	endTimeField.set('value', endTime);
	endTimeField.placeAt(span);
	//報到成功提示訊息
	var label2 = document.createElement("label");
	label2.setAttribute("for", "trainingReturnMsg"+now);
	label2.setAttribute("style", "margin-left:4px");
	label2.innerHTML = "報到成功提示訊息";
	span.appendChild(label2);
	//報到成功訊息input
	var trainingReturnMsg = document.createElement("input");
	trainingReturnMsg.setAttribute("type", "text");
	trainingReturnMsg.setAttribute("name", "trainingReturnMsg");
	trainingReturnMsg.setAttribute("id", "trainingReturnMsg"+now);
	trainingReturnMsg.setAttribute("style", "margin-left:4px");
	trainingReturnMsg.setAttribute("value", "報到成功");
	span.appendChild(trainingReturnMsg);
	if(trainingDigitalHour==1){
		//本次報到認列 實體時數
		var label3 = document.createElement("label");
		label3.setAttribute("for", "trainingAdmitHour"+now);
		label3.setAttribute("style", "margin-left:4px");
		label3.innerHTML = "本次報到認列 實體時數:";
		span.appendChild(label3);
		//認列 實體時數input
		var trainingAdmitHour = document.createElement("input");
		trainingAdmitHour.setAttribute("type", "text");
		trainingAdmitHour.setAttribute("name", "trainingAdmitHour");
		trainingAdmitHour.setAttribute("id", "trainingAdmitHour"+now);
		trainingAdmitHour.setAttribute("style", "width:50px;margin-left:4px");
		trainingAdmitHour.setAttribute("value", "0");
		trainingAdmitHour.setAttribute("onkeyup", "hourDistribution();");
		span.appendChild(trainingAdmitHour);
	}else{
		//本次報到認列 實體時數
		var label3 = document.createElement("label");
		label3.setAttribute("for", "trainingAdmitHour"+now);
		label3.setAttribute("style", "margin-left:4px");
		label3.innerHTML = "本次報到認列時數:";
		span.appendChild(label3);
		//認列 實體時數input
		var trainingAdmitHour = document.createElement("input");
		trainingAdmitHour.setAttribute("type", "text");
		trainingAdmitHour.setAttribute("name", "trainingAdmitHour");
		trainingAdmitHour.setAttribute("id", "trainingAdmitHour"+now);
		trainingAdmitHour.setAttribute("style", "width:50px;margin-left:4px");
		trainingAdmitHour.setAttribute("value", "0");
		trainingAdmitHour.setAttribute("onkeyup", "hourDistribution();");
		span.appendChild(trainingAdmitHour);
	}
	if(trainingDigitalHour==1){
		//本次報到認列 數位時數
		var label4 = document.createElement("label");
		label4.setAttribute("for", "trainingAdmitDigitalHour"+now);
		label4.setAttribute("style", "margin-left:4px");
		label4.innerHTML = "數位時數:";
		span.appendChild(label4);
		//認列 數位時數input
		var trainingAdmitDigitalHour = document.createElement("input");
		trainingAdmitDigitalHour.setAttribute("type", "text");
		trainingAdmitDigitalHour.setAttribute("name", "trainingAdmitDigitalHour");
		trainingAdmitDigitalHour.setAttribute("id", "trainingAdmitDigitalHour"+now);
		trainingAdmitDigitalHour.setAttribute("style", "width:50px;margin-left:4px");
		trainingAdmitDigitalHour.setAttribute("value", "0");
		trainingAdmitDigitalHour.setAttribute("onkeyup", "hourDistribution();");
		span.appendChild(trainingAdmitDigitalHour);
	}else{
		//認列 數位時數input
		var trainingAdmitDigitalHour = document.createElement("input");
		trainingAdmitDigitalHour.setAttribute("type", "hidden");
		trainingAdmitDigitalHour.setAttribute("name", "trainingAdmitDigitalHour");
		trainingAdmitDigitalHour.setAttribute("id", "trainingAdmitDigitalHour"+now);
		trainingAdmitDigitalHour.setAttribute("value", "0");
		span.appendChild(trainingAdmitDigitalHour);
	}
	
	//刪除
	var delHref = document.createElement("a");
	delHref.setAttribute("href", "javascript:trainingRemoveDigitalSignConfig(" + now + ",'')");
	var delImg = document.createElement("img");
	delImg.setAttribute("src", "images/delete.gif");
	delHref.appendChild(delImg);
	span.appendChild(delHref);
	
	container.appendChild(span);
}
function trainingRemoveDigitalSignConfig(id,tdsId) {
	if(tdsId != '')
		trainingDigitalSignConfigDel(tdsId);
	var obj = document.getElementById(id);
	var container = obj.parentNode;
	container.removeChild(obj);
}
function trainingDigitalSignConfigDel(tdsId){
	dojo.xhrPost({
		url : "trainingDigitalSignTimeDel.do",
		content : {
			tdsId : tdsId
		},
		load : function(response, ioArgs) {
			
		}
	});
}

function attendStatus(){
	var radios = document.getElementsByName('attendStatus');
	var attendStatus;
	for (var i = 0, length = radios.length; i < length; i++) {
		if (radios[i].checked) {
		  attendStatus = radios[i].value;
		  break;
		}
	}
	var params = "tcbId=" + document.getElementById("tcbId").value + "&attendStatus=" + attendStatus + "&dept=" + document.getElementById("dept").value;
	if(document.getElementById("scoreStatus").checked)
		params = params + "&scoreStatus=0"
	dojoAjaxHref("trainingScoreList.do?" + params , "divTrainingInitBottom");
}
function trainingHelp() {
	eipDialogPopup("trainingHelp.do", "操作說明");
}

//匯入學習紀錄精進-列出成功的筆數
function trainingImportLogShowSuccessRecord(logId){
	eipDialogPopup('trainingImportLogShowSuccessRecord.do?logId=' + logId, '匯入資料');
}
function trainingImportLogShowSuccessRecordPage(PageNo){
	var logId = document.getElementById('logId').value;
	eipDialogPopup('trainingImportLogShowSuccessRecord.do?logId=' + logId+"&page="+PageNo, '匯入資料');
}
//匯入學習紀錄精進-列出略過的筆數
function trainingImportLogShowSkipRecord(logId){
	eipDialogPopup('trainingImportLogShowFailRecord.do?logId=' + logId + "&type=1", '略過資料');
}
function trainingImportLogShowSkipRecordPage(PageNo){
	var logId = document.getElementById('logId').value;
	eipDialogPopup('trainingImportLogShowFailRecord.do?logId=' + logId + "&type=1" + "&page="+PageNo, '略過資料');
}
//匯入學習紀錄精進-列出失敗的筆數
function trainingImportLogShowFailRecord(logId){
	eipDialogPopup('trainingImportLogShowFailRecord.do?logId=' + logId + "&type=2", '失敗資料');
}
function trainingImportLogShowFailRecordPage(PageNo){
	var logId = document.getElementById('logId').value;
	eipDialogPopup('trainingImportLogShowFailRecord.do?logId=' + logId + "&type=2" + "&page="+PageNo, '失敗資料');
}
//梯次數量
function trainingMultipleBranch(show) {
	document.getElementById("branchCountSelected").value = show;
	if(show == 1){
		//一梯,將梯次的tab disabled
		document.getElementById("divTrainingBranch").style.display = "block";
		dijit.byId('tabTrainingBranch').setAttribute('disabled', true);
	}else{
		//多梯
		if(trainingMasterCheck()){
			//從草稿進入此頁，會有classId
			var classId = document.getElementById("classId").value;
			trainingMasterSave(classId); //帶入classId才不會造成新增二次
			document.getElementById("branchNo1").disabled = true;
			document.getElementById("divTrainingBranch").style.display = "none";
			destroyDojoObject("divTrainingBranch");
			var tId = document.getElementById("tId").value;
			dijit.byId('tabTrainingBranch').setAttribute('disabled', false);
		}else{
			//必填欄位沒寫，恢復到一梯的狀態
			document.getElementById("branchNo1").checked = true;
			document.getElementById("divTrainingBranch").style.display = "block";
			dijit.byId('tabTrainingBranch').setAttribute('disabled', true);
		}
	}
}
//檢核課程基本資料
function trainingMasterCheck(){
	var colorCode = '#ffffb3';
	var pass = false;
	var theForm = document.getElementById("trainingMasterForm");
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var classType = theEditForm.classType.value;
	var govCertify = get_radio_value("govCertify", "1");
	var techCertify = get_radio_value("techCertify", "1");
	var techCertifyCount = get_checkbox_count("trainingTechCertify");
	if (theForm.className.value == "") {
		alert("請輸入「課程名稱」。");
		$('.musthave').css('background-color', colorCode);
		theForm.className.focus();
	} else if (theForm.publishDept.value == "") {
		alert("請輸入「主辦機關/單位」。");
		$('.musthave').css('background-color', colorCode);
		theForm.publishDept.focus();
	// 水保不要判斷這兩個欄位所以拿掉 20181128@Morris
	/*
	}else if(theForm.purpose.value == ""){
		alert("請輸入「課程目的」。");
		theForm.purpose.focus();
	}else if(theForm.outline.value == ""){
		alert("請輸入「內容簡介」。");
		theForm.outline.focus();
	*/
	} else if (theForm.attendTimes.value == "") {
		alert("請輸入「應簽到次數」。");
		$('.musthave').css('background-color', colorCode);
		theForm.attendTimes.focus();
	} else if (govCertify == "1" && theForm.certifyDegree.value == "") {
		alert("請輸入「學位學分」。");
	} else if (govCertify == "1" && theForm.certifyClassType.value == "") {
		alert("請輸入「課程類別代碼」。");
	} else if (govCertify == "1" && theForm.certifyLocation.value == "") {
		alert("請輸入「上課縣市」。");
	} else if (govCertify == "1" && theForm.certifyPeriod.value == "") {
		alert("請輸入「期別」。");
	} else if (govCertify == "1" && !checkPositiveNumber(theForm.certifyPeriod, "期別", "GT")) {
	} else if (govCertify == "1" && theForm.certifyUnit.value == "") {
		alert("請輸入「訓練總數單位」。");
	}else if (theForm.eipTrainingTechCertify.value == "TRUE" && techCertify == "1" && techCertifyCount == 0) {
		alert("請勾選「適用科別」。");
	}else{
		pass = true;
	}
	return pass;
}
//檢核梯次資料
function trainingBranchCheck(){
	var theEditForm = document.getElementById("trainingEditForm");
	var theForm = document.getElementById("trainingClassBranchMainForm");
	var tId = theEditForm.tId.value;
	var classType = theEditForm.classType.value;
	var totalLesson = document.getElementById("totalLesson");
	var pass = true;
	var trainingDigitalSign = document.getElementById("trainingDigitalSign").value;
	if(trainingDigitalSign==1){
		var realHour = parseFloat(theForm.realHour.value);
		var digitalHour = parseFloat(theForm.digitalHour.value);
		var totalHour = parseFloat(document.getElementById("totalHour").value);
		var beaconTimes = document.getElementsByName("trainingAdmitHour");
		var beaconDigitalTimes = document.getElementsByName("trainingAdmitDigitalHour");
		var trainingDigitalSignIds = document.getElementsByName("trainingDigitalSignId");
		var totalbeaconTimes = parseFloat("0");
		var totalbeaconDigitalTimes = parseFloat("0");
		if(trainingDigitalSignIds.length>0){
			for(var i = 0;i<trainingDigitalSignIds.length;i++){
				totalbeaconTimes=totalbeaconTimes+parseFloat(document.getElementById("trainingAdmitHour"+trainingDigitalSignIds[i].value).value);
				totalbeaconDigitalTimes=totalbeaconDigitalTimes+parseFloat(document.getElementById("trainingAdmitDigitalHour"+trainingDigitalSignIds[i].value).value);
			}
		}
		if(beaconTimes.length>0){
			for(var i = 0;i<beaconTimes.length;i++){
				if(beaconTimes[i].value==null||beaconTimes[i].value==0){
					continue;
				}
				totalbeaconTimes=totalbeaconTimes+parseFloat(beaconTimes[i].value);
			}
		}
		if(beaconDigitalTimes.length>0){
			for(var i = 0;i<beaconDigitalTimes.length;i++){
				if(beaconDigitalTimes[i].value==null||beaconDigitalTimes[i].value==0){
					continue;
				}
				totalbeaconDigitalTimes=totalbeaconDigitalTimes+parseFloat(beaconDigitalTimes[i].value);
			}
		}
		if(totalbeaconTimes!=realHour||totalbeaconDigitalTimes!=digitalHour){
			alert("【課程時數】必須等於【數位報到認列總時數】");
			pass = false;
		}
	}
	var hasTrainingAdmitHour = [];
	var trainingAdmitHourInput = document.getElementsByTagName("input");
	for(var i = 0; i < trainingAdmitHourInput.length; i++) {
	    if(trainingAdmitHourInput[i].name.indexOf('trainingAdmitHour') == 0) {
	    	hasTrainingAdmitHour.push(trainingAdmitHourInput[i]);
	    }
	    if(trainingAdmitHourInput[i].name.indexOf('trainingAdmitDigitalHour') == 0) {
	    	hasTrainingAdmitHour.push(trainingAdmitHourInput[i]);
	    }
	}
	if (hasTrainingAdmitHour.length > 0) {
		for (var i = 0; i < hasTrainingAdmitHour.length ; i++) {
			if (!hasTrainingAdmitHour[i].value.trim().match(/^[0-9]+\.{0,}[0-9]{0,}$/)){
				alert("「本次報到認列時數」請輸入數字");
				pass = false;
				break;
			}
		}
	}

	if (theForm.cancelLimit != undefined && theForm.cancelLimit.value == "") {
		pass = false;
		alert("請輸入「取消報名限制」。");
		theForm.cancelLimit.focus();
	} else if (theForm.cancelLimit != undefined && theForm.cancelLimit.value != "") {
		if (!checkPositiveNumber(theForm.cancelLimit, '取消報名限制', 'GE')) {
			pass = false;
		}
	}else if (document.getElementById("notifyWay1").checked == false && document.getElementById("notifyWay2").checked == false) {
		pass = false;
		alert("請輸入「錄取通知方式」。");
	}else if (classType == "1" && theForm.contactContent != null && theForm.contactContent.value == "") {
		pass = false;
		alert("請輸入「聯絡方式」。");
		theForm.contactContent.focus();
	} else if (totalLesson != undefined && totalLesson.value == "0") {
		pass = false;
		alert("請輸入「課表」。");
	}
	if (pass) {
		//20230418增加數位報到開放時間「多筆」檢查
		var beaconStartDates = document.querySelectorAll("[name^='beaconStartDate']");
		var beaconStartTimes = document.querySelectorAll("[name^='beaconStartTime']");
		var beaconEndDates = document.querySelectorAll("[name^='beaconEndDate']");
		var beaconEndTimes = document.querySelectorAll("[name^='beaconEndTime']");
		var beaconTimeCheck = true;
		var beaconTimeApplyTimeCheck = true;
		var beaconTimeApplyTimeCheck2 = true;
		if (beaconStartDates.length > 0 ) {
			for(var i = 0; i < beaconStartDates.length; i++){
				console.log('beaconStartDates[i].value:'+beaconStartDates[i].value);
				console.log('dijit:'+dijit.byId("startDate").get('displayedValue'));
				if(new Date(beaconStartDates[i].value.replace(/\//g, "-") + " " + beaconStartTimes[i].value.substring(1)) > new Date(beaconEndDates[i].value.replace(/\//g, "-") + " " + beaconEndTimes[i].value.substring(1))){
					console.log('beaconStartDates[i].value:'+beaconStartDates[i].value);
					beaconTimeCheck = false;
				} else if(new Date(dijit.byId("startDate").get('displayedValue') + " 00:00:00") > new Date(beaconStartDates[i].value.replace(/\//g, "-") + " 00:00:00")){
					beaconTimeApplyTimeCheck = false;
				} else if(new Date(beaconEndDates[i].value.replace(/\//g, "-") + " 00:00:00") > new Date(dijit.byId("endDate").get('displayedValue') + " 00:00:00")){
					beaconTimeApplyTimeCheck2 = false;
				}
			}	
		}
		/*if (document.getElementById("notifyWay1").checked) {
			if (theForm.notifyContent != null && theForm.notifyContent.value == "") {
				pass = false;
				alert("請輸入「錄取通知內容」。");
				theForm.notifyContent.focus();
			}
		}*/
		if (theForm.meetingRoom.value == "room" && theForm.room.value == "") {
			pass = false;
			alert("請輸入「上課地點」。");
		} else if (dijit.byId("startDate") == "" || dijit.byId("startTime") == "" || dijit.byId("endDate") == "" || dijit.byId("endTime") == "") {
			pass = false;
			alert("請輸入「上課時間」。");
		//}else if (  (dijit.byId("startDate") > dijit.byId("endDate") ) ){
		} else if ( (dijit.byId("startDate").get('displayedValue') + " " + dijit.byId("startTime").get('displayedValue') > dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("endTime").get('displayedValue')) ) {
			pass = false;
			alert("上課結束時間不得早於開始時間。");
		} else if ( (dijit.byId("applyStartDate") == "" || dijit.byId("applyStartTime") == "" || dijit.byId("applyEndDate") == "" || dijit.byId("applyEndTime") == "") ) {
			pass = false;
			alert("請輸入「報名時間」。");
		//}else if (  (dijit.byId("applyStartDate") > dijit.byId("applyEndDate") ) ){
		} else if ( (dijit.byId("applyStartDate").get('displayedValue') + " " + dijit.byId("applyStartTime").get('displayedValue') > dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue')) ) {
			pass = false;
			alert("報名結束時間不得早於報名開始時間。");
		//}else if(dijit.byId("applyStartDate") > dijit.byId("startDate") ){
		} else if (dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue') > dijit.byId("startDate").get('displayedValue') + " " + dijit.byId("startTime").get('displayedValue')) {
			pass = false;
			alert("報名時間應設定在上課時間之前。(" + dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue') + ">" + dijit.byId("startDate").get('displayedValue') + " " + dijit.byId("startTime").get('displayedValue') + ")");
		//}else if( dijit.byId("applyEndDate") > dijit.byId("endDate") ){
		} else if (dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue') > dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("endTime").get('displayedValue')) {
			pass = false;
			alert("報名時間應設定在上課時間之前。(" + dijit.byId("applyEndDate").get('displayedValue') + " " + dijit.byId("applyEndTime").get('displayedValue') + ">" + dijit.byId("endDate").get('displayedValue') + " " + dijit.byId("endTime").get('displayedValue') + ")");
		} else if (beaconStartDates.length > 0 && !beaconTimeCheck) {
			pass = false;
			alert("數位報到結束時間不得早於開始時間。");
		} else if (beaconStartDates.length > 0 && !beaconTimeApplyTimeCheck) {
			pass = false;
			alert("數位報到日期不得早於上課開始日期。");
		} else if (beaconStartDates.length > 0 && !beaconTimeApplyTimeCheck2) {
			pass = false;
			alert("數位報到日期不得晚於上課結束日期。");
		} else if (document.querySelector('input[name="govCertify"]:checked').value == 1 && (theForm.totalHour.value == 0 || theForm.totalHour.value == ""||theForm.totalHour.value==null)) {
			pass = false;
			alert("請設定時數，總時數不可等於0");
		/*} else if (theForm.totalQuota.value == "") {
		  	pass = false;
		  alert("請輸入「正取總名額」。");*/
		} else if (isNaN(theForm.totalQuota.value)) {
			pass = false;
			alert("「正取總名額」請輸入數字。");
		} else if (theForm.totalQuota.value < 0) {
			pass = false;
			alert("「正取總名額」請輸正整數。");
		/*} else if (theForm.totalWaitingQuota.value == "") {
			pass = false;
			alert("請輸入「備取總名額」。");*/
		} else if (isNaN(theForm.totalWaitingQuota.value)) {
			pass = false;
			alert("「備取總名額」請輸入數字。");
		} else if (theForm.totalWaitingQuota.value < 0) {
			pass = false;
			alert("「備取總名額」請輸正整數。");
		}else if (document.getElementById("limitType2") != null && document.getElementById("limitType2").checked) {
			var depts = document.getElementsByName("limitDept");
			var totalQuota = parseInt(document.getElementById("totalQuota").value);
			var totalWaitingQuota = parseInt(document.getElementById("totalWaitingQuota").value);
			var deptTotalQuota = 0;
			var deptTotalWQuota = 0;
			for (var i = 0; i < depts.length; i++) {
				var dept = depts[i].value;
				var ptr1 = dept.indexOf("=");
				var ptr2 = dept.indexOf(",");
				var orgOu = dept.substring(ptr1 + 1, ptr2);
				var qTextId = "q" + orgOu;
				var wTextId = "w" + orgOu;
				console.log(qTextId);
				if (document.getElementById(qTextId).value == "" || document.getElementById(wTextId).value == "") {
					pass = false;
					alert("請輸入「配額」。");
				} else if (isNaN(document.getElementById(qTextId).value) || isNaN(document.getElementById(wTextId).value)) {
					pass = false;
					alert("「配額」請輸入數字。");
				} else if (document.getElementById(qTextId).value < 0 || document.getElementById(wTextId).value < 0) {
					pass = false;
					alert("「配額」請輸入0或是正整數。");
				}
			}
			//檢查機關的配額是否 = 總名額
				for (var i = 0; i < depts.length; i++) {
					var dept = depts[i].value;
					var ptr1 = dept.indexOf("=");
					var ptr2 = dept.indexOf(",");
					var orgOu = dept.substring(ptr1 + 1, ptr2);
					var qTextId = "q" + orgOu;
					var wTextId = "w" + orgOu;
					deptTotalQuota = deptTotalQuota + parseInt(document.getElementById(qTextId).value);
					deptTotalWQuota = deptTotalWQuota + parseInt(document.getElementById(wTextId).value);
				}
				if (totalQuota != deptTotalQuota) {
					pass = false;
					alert("尚有未分配的正取名額 (各機關的「正取配額」加總 必須 與 「正取總名額」相等。)");
				} else if (totalWaitingQuota != deptTotalWQuota) {
					pass = false;
					alert("尚有未分配的備取名額 (各機關的「備取配額」加總 必須 與 「備取總名額」相等。)");
				}
		}
		
		if(document.getElementById("applyNoticeDesc") != null && document.getElementById("applyNoticeDesc").value != '') {
			pass = trainingTextAreaWordsCheck('applyNoticeDesc', '300');
		}
	}
	return pass;
}
//同時儲存課程與梯次資料
function trainingMasterBranchSave(classId,tcbId) {
	var colorCode = '#ffffb3';
	var theForm = document.getElementById("trainingMasterForm");
	//var theEditForm = document.getElementById("trainingEditForm");
	var tId = document.getElementById("tId").value;
	var classType = document.getElementById("classType").value;
	if (classId == '' && tId != '') {
		//新增後修改
		classId = tId;
	}
	//var masterPassCheck = trainingMasterCheck();
	if(trainingMasterCheck() && trainingBranchCheck()){
		$('.musthave').css('background-color', '');
		document.getElementById("trainingMasterSaveBtn").value = "儲存中...";
		document.getElementById("trainingMasterSaveBtn").disabled = true;
		document.getElementById("trainingMasterNextBtn").disabled = true;
		document.getElementById("trainingMasterResetBtn").disabled = true;
		var theBranchForm = document.getElementById("trainingClassBranchMainForm");
		var totalLesson = document.getElementById("totalLesson");
		try {
			dojo.xhrPost({
				url : "trainingMasterSave.do",
				content : {
					itemNo : classId,
					classType : classType
				},
				form : theForm,
				handleAs : "json",
				load : function(response, ioArgs) {
					//alert("11");
					try {
						//alert(response.responseStr);
						document.getElementById("tId").value = response.tId;
						document.getElementById("classType").value = response.classType;
						if (response.responseStr.indexOf("成功") != -1) {
							//梯次儲存
							var sel = document.getElementById("assetType");
							var assetTypeName;
							if (sel != undefined) {
								assetTypeName = sel.options[sel.selectedIndex].text;
							}
							dojo.xhrPost({
								url : "trainingBranchSave.do",
								content : {
									tcbId : tcbId,
									tId : document.getElementById("tId").value,
									assetTypeName : assetTypeName
								},
								form : theBranchForm,
								handleAs : "json",
								load : function(response, ioArgs) {
									alert(response.responseStr);
									document.getElementById("tId").value = response.tId;
									if (response.responseStr.indexOf("成功") != -1) {
										//changTabSelect("tabTrainingMain","tabTrainingPreview");
										// 開課作業 or 我的草稿
										//trainingBranchMainShow('');
										//dojoAjaxHref("trainingBranchForm.do?tcId="+tId, "divTrainingBranch");
										changTabSelect("tabTrainingMain", "tabTrainingPreview");
										window.location.hash = "#tabTrainingMain";
										window.location.hash = "#tabTrainingPreview";
									}
								}
							});
						}
					} catch (e) {
						//changTabSelect("tabTrainingMain", "tabTrainingBranch");
						logMyErrors(e) // 把例外物件傳給錯誤處理器
					}
				}
			});
		} catch (e) {
			//changTabSelect("tabTrainingMain", "tabTrainingBranch");
			logMyErrors(e) // 把例外物件傳給錯誤處理器2
		}
	}
}
//===選擇協辦對象=====
function trainingEditorSelect(org_type, org_name, org_dn) {
	if(org_type != "PERSON"){
		//====點選非單位=====
		alert("請選擇「人員」。");
	}else{
		var theForm = document.trainingMasterForm;
		theForm.publishName.value = org_name;
		theForm.publishDn.value = org_dn;
		document.getElementById("spanTrainingPublisher").innerHTML = org_name;	
		eipDialogClose();
	}
	if(document.getElementById("eipTrainingTelAttr") != null){
		var telAttr = document.getElementById("eipTrainingTelAttr").value;
		var attrs = "deptPath;"+telAttr;
		dojo.xhrPost({
			url : "trainingGetPersonProfile.do",
			content: {
				memberDns:org_dn,
				attrs:attrs
			},
			handleAs : "json",
			load : function(response, ioArgs){
				//alert(response[0].deptPath);
				for (var i = 0; i < response.length; i++) {
					if (response[i].deptPath != undefined) {
						document.getElementById("publishDept").value = response[i].deptPath;
					}
					if (response[i].telAttr != undefined) {
						document.getElementById("publishTel").value = response[i].telAttr;
					}
				}	
			}
		});
	}
}
function trainingClassBranchLessonImportForm(quota) {
	eipDialogPopup("fileUploadForm.do?uploadQuota=" + quota + "&jscript=trainingClassBranchLessonFileUpload('trainingClassBranchLessonImportUpload','" + quota + "')", "上傳課表");
}
function trainingClassBranchLessonFileUpload(url, quota) {
	var fileName = document.getElementById("filename");
	var theForm = document.getElementById("uploadForm");
    if(fileName.value == ""){
		alert("請選擇檔案上傳。");
	}else{
		var param = document.getElementById("param").value;
		var lastIndex = fileName.value.lastIndexOf(".");
		var fileType = fileName.value.substring(lastIndex+1).toLowerCase();
		if(fileType == 'csv'){
			document.getElementById("uploadBtn").value = "匯入中...";
			document.getElementById("uploadBtn").disabled = true;
			dojo.io.iframe.send({
				form: "uploadForm",
			      url: url+".do?uploadQuota="+quota+"&param="+encodeURIComponent(param),
			      handleAs: "html", //response type from the server
			      handle: function(response, ioArgs){
			    	  eipDialogClose();
			    	  var dataSize = document.getElementById("rawDatasSize").value;
			    	  var div2 = parent.document.getElementById('divTrainingImportLessonData2');
			    	  div2.innerHTML = "";
			    	  var lastData = document.getElementById("importLessonData"+dataSize).value;
			    	  var lastDataArray = lastData.split(",");
			    	  var dataMaxDay = lastDataArray[0];
			    	  var oldMaxDay = document.getElementById("maxDay").value;
			    	  var pass = true;
			    	  
			    	  if(oldMaxDay<dataMaxDay){
			    		  var addNum = dataMaxDay-oldMaxDay;
			    		  for(i=0;i<addNum;i++){
			    			  lessonAddDay();
			    		  }
			    	  }
			    	  
			    	  for(i=1;i<=dataSize;i++){
			    		  div2.innerHTML = "";
			    		  var data = document.getElementById("importLessonData"+i).value;
			    		  var NewArray = data.split(",");
			    		  var lecturerSize = ((NewArray.length-9)/3)+1;//講師人數2
			    		  var htmlTemp ="<form id=\"trainingImportLessonDataTmpForm\" name=\"trainingImportLessonDataTmpForm\">";
			    		  for(a=0;a<9;a++){
			    			  if(a==0){
			    				  htmlTemp += "<input type=\"hidden\" id=\"lessonDay2\" name=\"lessonDay2\" value=\""+NewArray[0]+"\">";
			    			  }else if(a==1){
			    				  htmlTemp += "<input type=\"hidden\" id=\"lessonSession2\" name=\"lessonSession2\" value=\""+NewArray[1]+"\">";
			    			  }else if(a==2){
			    				  htmlTemp += "<input type=\"hidden\" id=\"lessonStartTime2\" name=\"lessonStartTime2\" value=\""+NewArray[2]+"\">";
			    			  }else if(a==3){
			    				  htmlTemp += "<input type=\"hidden\" id=\"lessonStartEnd2\" name=\"lessonStartEnd2\" value=\""+NewArray[3]+"\">";
			    			  }else if(a==4){
			    				  htmlTemp += "<input type=\"hidden\" id=\"lessonContent2\" name=\"lessonContent2\" value=\""+NewArray[4]+"\">";
			    			  }else if(a==5){
			    				  for(b=0;b<lecturerSize;b++){
			    					  htmlTemp += "<input type=\"hidden\" id=\"lecturerName2-"+(b+1)+"\" name=\"llecturerName2\" value=\""+NewArray[5+b]+"\">";
			    				  }
			    			  }else if(a==6){
			    				  for(b=0;b<lecturerSize;b++){
			    					  htmlTemp += "<input type=\"hidden\" id=\"lecturerJob2-"+(b+1)+"\" name=\"llecturerJob2\" value=\""+NewArray[6+lecturerSize-1+b]+"\">";
			    				  }
			    			  }else if(a==7){
			    				  for(b=0;b<lecturerSize;b++){
			    					  htmlTemp += "<input type=\"hidden\" id=\"lecturerWork2-"+(b+1)+"\" name=\"llecturerWork2\" value=\""+NewArray[7+(lecturerSize-1)*2+b]+"\">";
			    				  }
			    			  }else if(a==8){
			    				  htmlTemp += "<input type=\"hidden\" id=\"isClass2\" name=\"isClass2\" value=\""+NewArray[NewArray.length-1]+"\"></form>";
			    			  }
			    		  }
			    		  var newdiv = document.createElement("div");
			    		  newdiv.innerHTML = htmlTemp;
			    		  div2.appendChild(newdiv);
			    		  var lessonDay2 = document.getElementById("lessonDay2").value;
			    		  var lessonSession2 = document.getElementById("lessonSession2").value;
			    		  var lessonStartTime2 = document.getElementById("lessonStartTime2").value;
			    		  var lessonStartEnd2 = document.getElementById("lessonStartEnd2").value;
			    		  var lessonContent2 = document.getElementById("lessonContent2").value;
			    		  var isClass2 = document.getElementById("isClass2").value;
			    		  lessonAddClass(lessonDay2,lessonSession2,lessonStartTime2,lessonStartEnd2,lessonContent2,isClass2,lecturerSize);
			    	  }
			      }
			});
		}else{
			alert("上傳檔案格式不符！\n請重新確認....");
		}
	}
    
}
function syncDelay(milliseconds){
 var start = new Date().getTime();
 var end=0;
 while( (end-start) < milliseconds){
     end = new Date().getTime();
 }
}
function lessonAddClass(lessonDay2,lessonSession2,lessonStartTime2,lessonEndTime2,lessonContent2,isClass2,lecturerSize){
	 // 目前選擇的天數
    var currentSelectDay = lessonDay2;
    // 對應梯次的token
    var lessonToken = document.getElementById("lessonToken").value;
    // 目前有的節總數，從0開始
    var totalLesson = document.getElementById("totalLesson-"+currentSelectDay).value;
    // 目前有的講師欄位，從1開始
    var totalLecturers = lecturerSize;
	// 是否為正課
	var isClass = isClass2;
	console.log("isClass:"+isClass);
    // 更新總時數
    ++totalLesson;
    
    var theForm = document.getElementById("trainingImportLessonDataTmpForm");
    var llecturerNames2 = document.getElementsByName("llecturerName2");
    var llecturerJobs2 = document.getElementsByName("llecturerJob2");
    var llecturerWorks2 = document.getElementsByName("llecturerWork2");
    var d1, d2, d3;
    var d5 = [];
    var d6 = [];
    var d7 = [];
    for(c=0;c<lecturerSize;c++){
    	d5[c] = document.getElementById("lecturerWork2-"+(c+1)).value;
    	d6[c] = document.getElementById("lecturerJob2-"+(c+1)).value;
    	d7[c] = document.getElementById("lecturerName2-"+(c+1)).value;
    	console.log(c);
    }
    try {
      // 課程時間
      d1 = lessonStartTime2;        // 課程開始時間
      d2 = lessonEndTime2;          // 課程結束時間
      // 課程內容
      d3 = lessonContent2;
      if (d3 == null || d3 === '')
        throw '課程內容為空';
    } catch(err) {
      $('#lessonTimeTd').css('background-color', '#fffbd8');
      $('#lessonContentTd').css('background-color', '#fffbd8');
      
      showMessage('請填寫下列欄位:<br>課表時間、課程內容');
      console.log(err.message);
      return;
    }
    // 課程節次
    var lessonNo = lessonSession2;
	syncDelay(1000);
    var data = {
      lessonToken: lessonToken,
      lessonNo: lessonNo,
      startTime: d1,
      endTime: d2,
      content: d3,
      whichDay: currentSelectDay,
	  isClass: isClass
    };
    dojo.xhrPost({
		url : "trainingClassBranchLessonAdd2.do",
		form : theForm,
		content: {
			lessonToken: lessonToken,
		      lessonNo: lessonNo,
		      startTime: d1,
		      endTime: d2,
		      content: d3,
		      whichDay: currentSelectDay,
			  isClass: isClass
		},
		handleAs : "json",
		load : function(response, ioArgs){
			if (response.status === 'ok') {
		    	
		        // 更新表格
		        var tr = 
		          '<tr class="ntpcField" id="lessontr-'+currentSelectDay+'-'+ lessonNo+'">' +     // 寫到對應的table > tr
		          '   <td class="ntpcData">' +
		          '   <img src="images/arrow-up.gif" class="ntpcIcon" onClick="switchLesson(\'up\', '+lessonNo+', '+currentSelectDay+');" id="lessonup-'+currentSelectDay+'-'+lessonNo+'" style="cursor: pointer;" />' +
		          '   <img src="images/arrow-down.gif" class="ntpcIcon" onClick="switchLesson(\'down\', '+lessonNo+', '+currentSelectDay+');" id="lessondown-'+currentSelectDay+'-'+lessonNo+'" style="cursor: pointer;" />' +
		          ' </td>' +
		          '   <td class="ntpcData" style="width: 20px;"><span id="lessonNo-'+currentSelectDay+'-'+lessonNo+'">'+lessonNo+'</span><input type="hidden" name="lessonNo" value="'+lessonNo+'"/></td>' +
		          '   <td class="ntpcData">'+d1+' ~ '+d2+'</td>' +
		          '   <td class="ntpcData">'+d3.replace('\n', '<br>')+'</td>';
		        if (totalLecturers == 1) {
		          // 單一講師時
		          
		          tr += ' <td class="ntpcData">' + d5[0] + ' ' + d6[0] + ' ' + d7[0] + '</td>';
		        } else {
		          // 多位講師時
		          tr += ' <td class="ntpcData">';
		          for (i = 1; i <= totalLecturers; i++) {
		              
		              if (typeof d5[i-1] !== 'undefined' && typeof d6[i-1] !== 'undefined' && typeof d7[i-1] !== 'undefined') {
		                if (d5[i-1] !== '' || d6[i-1] !== '' || d7[i-1] !== '') {
		                  if (i < totalLecturers)
		                    tr += d5[i-1] + ' ' + d6[i-1] + ' ' + d7[i-1] + '<br>';
		                  else
		                    tr += d5[i-1] + ' ' + d6[i-1] + ' ' + d7[i-1];
		                }
		              }
		          }
		          tr += '</td>';
		        }
				//console.log("trainingOpenOutClass:","${eip.trainingOpenOutClass}");
				var trainingOpenOutClass = document.getElementById('trainingOpenOutClass').value;
				var trainingCloudFile = document.getElementById('trainingCloudFile').value;
				var trainingMaterialAuth = document.getElementById('trainingMaterialAuth').value;
				console.log(isClass+" "+trainingOpenOutClass+" "+trainingCloudFile+" "+trainingMaterialAuth);
				if(isClass == '是'){
				//是課程
				if(trainingOpenOutClass == 'TRUE'){//提供外部開課模組
					if(trainingCloudFile == 'TRUE'){//提供雲端硬碟檔案選取
						tr += '   <td class="ntpcData"><input type="hidden" id="delImages-'+currentSelectDay+'-'+lessonNo+'" value=""><div id="divLessonFile-'+currentSelectDay+'-'+lessonNo+'"></div><img src="images/menuIcon/upload2.png" class="ntpcIcon" onClick="trainingLessonFileUploadForm(\'${eip.trainingUploadQuota}\', \'divLessonFile-'+currentSelectDay+'-'+totalLesson+'\', \'上傳\', '+response.lessonId+', \''+lessonToken+'\', \'4\');" title="上傳檔案" style="cursor: pointer;" /><img src="images/menuIcon/upload.png" class="ntpcIcon" onClick="trainingEfolderFrom(\'divLessonFile-'+currentSelectDay+'-'+totalLesson+'\', '+response.lessonId+', \'4\');" title="選取雲端硬碟上檔案" style="cursor: pointer;" /></td>';
						tr += '   <td class="ntpcData"><input type="hidden" id="delImages-'+currentSelectDay+'-'+lessonNo+'" value=""><div id="divLessonFileOut-'+currentSelectDay+'-'+lessonNo+'"></div><img src="images/menuIcon/upload2.png" class="ntpcIcon" onClick="trainingLessonFileUploadForm(\'${eip.trainingUploadQuota}\', \'divLessonFile-'+currentSelectDay+'-'+totalLesson+'\', \'上傳\', '+response.lessonId+', \''+lessonToken+'\', \'4\');" title="上傳檔案" style="cursor: pointer;" /><img src="images/menuIcon/upload.png" class="ntpcIcon" onClick="trainingEfolderFrom(\'divLessonFile-'+currentSelectDay+'-'+totalLesson+'\', '+response.lessonId+', \'5\');" title="選取雲端硬碟上檔案" style="cursor: pointer;" /></td>';
					}else{
						tr += '   <td class="ntpcData"><input type="hidden" id="delImages-'+currentSelectDay+'-'+lessonNo+'" value=""><div id="divLessonFile-'+currentSelectDay+'-'+lessonNo+'"></div><img src="images/menuIcon/upload2.png" class="ntpcIcon" onClick="trainingLessonFileUploadForm(\'${eip.trainingUploadQuota}\', \'divLessonFile-'+currentSelectDay+'-'+totalLesson+'\', \'上傳\', '+response.lessonId+', \''+lessonToken+'\', \'4\');" title="上傳檔案" style="cursor: pointer;" /></td>';
						tr += '   <td class="ntpcData"><input type="hidden" id="delImages-'+currentSelectDay+'-'+lessonNo+'" value=""><div id="divLessonFileOut-'+currentSelectDay+'-'+lessonNo+'"></div><img src="images/menuIcon/upload2.png" class="ntpcIcon" onClick="trainingLessonFileUploadForm(\'${eip.trainingUploadQuota}\', \'divLessonFileOut-'+currentSelectDay+'-'+totalLesson+'\', \'上傳\', '+response.lessonId+', \''+lessonToken+'\', \'5\');" title="上傳檔案" style="cursor: pointer;" /></td>';
					}
					
				}else{
					
					//只有內部課程
					if(trainingCloudFile == 'TRUE'){//提供雲端硬碟檔案選取
						tr += '   <td class="ntpcData"><input type="hidden" id="delImages-'+currentSelectDay+'-'+lessonNo+'" value=""><div id="divLessonFile-'+currentSelectDay+'-'+lessonNo+'"></div><img src="images/menuIcon/upload2.png" class="ntpcIcon" onClick="trainingLessonFileUploadForm(\'${eip.trainingUploadQuota}\', \'divLessonFile-'+currentSelectDay+'-'+totalLesson+'\', \'上傳\', '+response.lessonId+', \''+lessonToken+'\', \'4\');" title="上傳檔案" style="cursor: pointer;" /><img src="images/menuIcon/upload.png" class="ntpcIcon" onClick="trainingEfolderFrom(\'divLessonFile-'+currentSelectDay+'-'+totalLesson+'\', '+response.lessonId+', \'4\');" title="選取雲端硬碟上檔案" style="cursor: pointer;" /></td>';
					}else{
						tr += '   <td class="ntpcData"><input type="hidden" id="delImages-'+currentSelectDay+'-'+lessonNo+'" value=""><div id="divLessonFile-'+currentSelectDay+'-'+lessonNo+'"></div><img src="images/menuIcon/upload2.png" class="ntpcIcon" onClick="trainingLessonFileUploadForm(\'${eip.trainingUploadQuota}\', \'divLessonFile-'+currentSelectDay+'-'+totalLesson+'\', \'上傳\', '+response.lessonId+', \''+lessonToken+'\', \'4\');" title="上傳檔案" style="cursor: pointer;" /></td>';
					}
				}

				}else{
				  //非課程
				  tr +=
		          '<td class="ntpcData"></td>';
				   	  if(trainingOpenOutClass == 'TRUE')
					 tr +='<td class="ntpcData"></td>';
				}
				tr +=
		          '   <td class="ntpcData" style="width: 40px;">' +
		          '   <img src="images/menuIcon/edit.png" class="ntpcIcon" onClick="editLesson('+lessonNo+','+currentSelectDay+');" title="編輯此節('+response.lessonId+')" id="lessonedit-'+currentSelectDay+'-'+lessonNo+'" style="cursor: pointer;">' +
		          '   <img src="images/menuIcon/delete.png" class="ntpcIcon" onClick="deleteLesson('+lessonNo+','+currentSelectDay+');" title="刪除此節('+response.lessonId+')" id="lessondel-'+currentSelectDay+'-'+lessonNo+'" style="cursor: pointer;">' ;
				if(totalLecturers > 0 && trainingMaterialAuth=="TRUE" && isClass == '是'){
				 tr += '   <img src="images/menuIcon/download.png" class="ntpcIcon" onClick="downloadAuth4Lesson(\''+lessonNo+'\','+currentSelectDay+');" title="下載著作財產權授權書('+response.lessonId+')" id="lessondel-'+currentSelectDay+'-'+lessonNo+'" style="cursor: pointer;">';
				}
				tr +=
		          ' </td>' +
		          '</tr>';
		        console.log("tr ->", tr);
		        
		        // 寫到對應的天數
		        $('#lessons-' + currentSelectDay).append(tr);
		        // 寫回目前的節數
		        // $('#totalLesson').val(lessonNo);
		        $('#totalLesson-' + currentSelectDay).val(lessonNo);
		        // 清空欄位
		        resetLectures('lectures', 'totalLecturers');
				//授權書下載
				if(trainingMaterialAuth =="TRUE" && totalLecturers > 0 && isClass == 1){
				   showMessage('請下載<font color="red">「著作財產權授權書」</font>給講師簽名後上傳至【課中作業>教材授權管理】', 'warning');
				}
		      } else {
		        console.log('error::', response.message);
		        alert('新增失敗，請洽系統管理者');
		      }
		}
	});
}
function lessonAddDay(){
	require([
        "dijit/layout/TabContainer",
        "dijit/layout/ContentPane",
        "dojo/dom-construct",
        "dojo/dom",
        "dojo/_base/lang",
        "dijit/registry",
        "dojo/domReady!"], function(TabContainer, ContentPane, domConstruct, dom, lang, registry) {
		 var startDate = new Date($('#startDate').val());
		 var endDate = new Date($('#endDate').val());
		 var diffTime = endDate.getTime() - startDate.getTime();
         var diffDays = diffTime / (1000 * 3600 * 24);  
		 if(diffDays == 0){
			alert("上課時間未跨日，請重新指定。");
			return;
		 }else{
			diffDays = diffDays + 1;
		 }
		  // 課程Tag
          var tc = registry.byId('lesson-tc');
          // 取得目前的天數+1
          var oldMaxDay = $('#maxDay').val();
          // newMaxDay是最大的天數，也是新增時所選到的天數
          var newMaxDay = parseInt(oldMaxDay) + 1;
		  //can mdy:課表的天數超過上課時間跨日天數要擋下
		  if(newMaxDay > diffDays){
			alert("上課時間未跨"+newMaxDay+"日，請重新指定。");
			return;
		  }
          // 回寫maxDay
          $('#maxDay').val(newMaxDay);
          var lessonToken = $('#lessonToken').val();
          // 加入Node
		  if("${eip.trainingOpenOutClass}" == "TRUE"){
			//有外部開課
			var node = domConstruct.toDom(
            '<div data-dojo-type="dojox/layout/ContentPane">' +
            ' <table class="ntpcMainBox" id="lessons-'+newMaxDay+'">' +
            '       <col width="30">' +
            '       <col width="20">' +
            '       <col width="120">' +
            '       <col width="175">' +
            '       <col width="175">' +
            '       <col width="140">' +
            '       <col width="140">' +
            '       <col width="50">' +
            '       <tr class="ntpcField">' +
            '           <td></td>' +
            '           <td>節</td>' +
            '           <td>時間</td>' +
            '           <td>課程內容</td>' +
            '           <td>講師</td>' +
            '           <td>簡報檔(內)</td>' +
            '           <td>簡報檔(外)</td>' +
            '           <td></td>' +
            '       </tr>' +
            '   </table>' +
            ' <input type="hidden" id="totalLesson-' + newMaxDay+'" value="0" />' +
            ' <input type="hidden" id="totalLecturers-' + newMaxDay+'" value="1"/>' +
            '</div>'
          	);
		  }else{
			//只有內部開課
			var node = domConstruct.toDom(
            '<div data-dojo-type="dojox/layout/ContentPane">' +
            ' <table class="ntpcMainBox" id="lessons-'+newMaxDay+'">' +
            '       <col width="30">' +
            '       <col width="20">' +
            '       <col width="120">' +
            '       <col width="175">' +
            '       <col width="175">' +
            '       <col width="140">' +
            '       <col width="140">' +
            '       <tr class="ntpcField">' +
            '           <td></td>' +
            '           <td>節</td>' +
            '           <td>時間</td>' +
            '           <td>課程內容</td>' +
            '           <td>講師</td>' +
            '           <td>簡報檔(內)</td>' +
            '           <td></td>' +
            '       </tr>' +
            '   </table>' +
            ' <input type="hidden" id="totalLesson-' + newMaxDay+'" value="0" />' +
            ' <input type="hidden" id="totalLecturers-' + newMaxDay+'" value="1"/>' +
            '</div>'
         	 );
		  }
          
          var newLessonDay = new ContentPane({
            title: "第" + newMaxDay + "日",
            currentDay: newMaxDay,
            content: node,
            closable: true,
            onShow: function() {    // 這邊一定要在anonymous function內呼叫，否則會變成selectPane(this)的執行結果賦值
              selectPane(this, lessonToken)
            },
            onClose: function() {
              closePane(this, lessonToken)
            }
          });
          tc.addChild(newLessonDay);
          tc.startup();
        });
	
}
function trainingIcMain(tcbId) {
	var param = "tcbId=" + tcbId;
	eipDialogPopup("trainingIcMain.do?" + param, "身分證掃描報名");
}
function trainingActingAdd(org_type, org_name, org_dn){
	var actingId = document.getElementById('actingId').value;
	if(org_type != "PERSON"){
		//====點選非單位=====
		alert("請選擇「人員」。");
	}else{
		var theForm = document.trainingShowUpForm;
		document.getElementById('actingName'+actingId).value = org_name;
		document.getElementById("tsrActing"+actingId).innerHTML = org_name+'<img src="images/delete.gif" onclick="trainingActingDel()">';
		var idx = org_dn.indexOf(",");
		var uid = org_dn.substring(3,idx);
		document.getElementById('actingUid'+actingId).value = uid;
		eipDialogClose();
	}		
}
function trainingActingDel(tsrId){
	document.getElementById('actingName'+tsrId).value = "";
	document.getElementById("tsrActing"+tsrId).innerHTML = "";
	document.getElementById('actingUid'+tsrId).value = "";
}
function trainingStudyRecordImportUploadForm(){
	nbgDialogPopup("trainingStudyRecordImportUploadForm.do" , "上傳匯入檔");
}
function trainingStudyRecordImportSave(quota){
	eipDialogPopup("fileUploadForm.do?uploadQuota="+quota+"&jscript=eipFileUpload('trainingStudyRecordImportSave','"+quota+"')&key=2", "上傳匯入檔");
}
function trainingStudyRecordImportSave2(){
	var theForm = document.getElementById("formImportLog");
	var fileImages = document.getElementsByName("fileImages");
	if(fileImages.length<1){
		alert("請上傳匯入檔");
	}else if(fileImages.length>1){
		alert("匯入檔不可大於1份");
	}else{
		document.getElementById("uploadBtn").innerHTML  = "匯入中...";
		document.getElementById('uploadBtn').disabled=true;
	    dojo.xhrPost({
	        url: "trainingStudyRecordImportSave2.do",
	        form: "formImportLog",
	        handleAs: "json",
	        load: function (response, ioArgs) {
				  alert('執行完成');
				  nbgDialogClose();
				  //dojoAjaxHref("trainingStudyRecordImport.do", "divTrainingInitTop");
				  trainingStudyRecordImportList();
	            if (response.success) {
	            } else {
					
	            }
	        }
	    });
	}
}
function trainingStudyRecordImportList(){
	dojoAjaxHref("trainingStudyRecordImportList.do?"+dojo.formToQuery("trainingStudyRecordImportForm"), "trainingStudyRecordImportList");
}
function trainingStudyRecordImportLogEdit(id){
	nbgDialogPopup("trainingStudyRecordImportLogEdit.do?id=" + id , "編輯備註");
}
function trainingStudyRecordImportLogEditSave(){
	    dojo.xhrPost({
	        url: "trainingStudyRecordImportLogEditSave.do",
	        form: "formImportLog",
	        handleAs: "json",
	        load: function (response, ioArgs) {
				nbgDialogClose();
				dojoAjaxHref("trainingStudyRecordImport.do", "divTrainingInitTop");
	            if (response.success) {
	            } else {
					
	            }
	        }
	    });
}
//====郵件範本管理====
function trainingMailTemplateIndex() {
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingMailTemplateIndex.do", "divTrainingInitBottom");
}

function trainingMailTemplateForm() {
	nbgDialogPopup("trainingMailTemplateForm.do?mode=1", "新增郵件範本");
}
function trainingMailTemplateFormEdit(id) {
	nbgDialogPopup("trainingMailTemplateForm.do?id=" + id+"&mode=1", "編輯郵件範本");
}
function trainingMailTemplateSave(){
	var token = document.getElementById("mailTemplateToken")==null? "" :document.getElementById("mailTemplateToken").value;
	var branchId = document.getElementById("branchId")==null? "" :document.getElementById("branchId").value;
	if(document.getElementById("selectStage").value == "0"){
		alert('請選擇使用階段。');
	}else{
	    dojo.xhrPost({
	        url: "trainingMailTemplateSave.do",
	        form: "trainingMailTemplateForm",
	        content : {
				token : token,
				branchId : branchId
			},
	        handleAs: "json",
	        load: function (response, ioArgs) {
	            if (response.success) {
					nbgDialogClose();
					if (response.mode == '1'){
						dojoAjaxHref("trainingMailTemplateIndex.do", "divTrainingInitBottom");
					}
					alert(response.returnMsg);
	            } else {
					alert(response.returnMsg);
	            }
	        }
	    });
	}
}
function trainingMailTemplateDel(id){
	if (confirm('確定刪除？')) {
	    dojo.xhrPost({
	        url: "trainingMailTemplateDel.do",
	        content : {
				id : id
			},
	        handleAs: "json",
	        load: function (response, ioArgs) {
	            if (response.success) {
					dojoAjaxHref("trainingMailTemplateIndex.do", "divTrainingInitBottom");
					alert(response.returnMsg);
	            } else {
					alert(response.returnMsg);
	            }
	        }
	    });
	}
}
function trainingMailTemplateFileUpload(quota){
	eipDialogPopup("fileUploadForm.do?uploadQuota="+quota+"&jscript=eipFileUpload('trainingMailTemplateFileUpload','"+quota+"')&key=2", "上傳匯入檔");
}
function trainingMailTemplateStageSelect(){
	var token = document.getElementById("mailTemplateToken").value;
	var branchId = document.getElementById("branchId").value;
	var selectTitles = document.getElementById('selectTitle');
	var files = '';
	var i, L = selectTitles.options.length - 1;
	   for(i = L; i >= 0; i--) {
		   selectTitles.remove(i);
	   }
	var selectStage = document.getElementById('selectStage').value;
	if(selectStage!='0'){
		dojo.xhrPost({
			url: "trainingMailTemplateStageSelect.do",
			content: {
				selectStage:selectStage,
				token : token,
				branchId : branchId
			},
			handleAs : "json",
			load: function(response, ioArgs) {
				if(response.titles != ""){
					var all = document.createElement('option');
					all.value = "0";
					all.innerHTML =  "選擇範本或自行輸入";
					selectTitles.appendChild(all);
					for(var i=0; i<response.titles.length; i++){
						var opt = document.createElement('option');
						opt.value = response.titles[i].split(",")[0];
						opt.innerHTML =  response.titles[i].split(",")[1];
						selectTitles.appendChild(opt);
					}
				}
				if(response.title != ""){
					document.getElementById("title").value = response.title;
					document.getElementById("content").innerHTML = response.content;
					document.getElementById("itemId").value = response.itemId;
				}else{
					document.getElementById("title").value = '';
					document.getElementById("content").innerHTML = '';
					document.getElementById("itemId").value = '';
					document.getElementById("divImportFile").innerHTML = '';
				}
			}
		});
	}else{
		var all = document.createElement('option');
		all.value = "0";
		all.innerHTML =  "請選擇使用階段";
		cidList.appendChild(all);
	}
}
function trainingMailTemplateTitleSelect(){
	var selectTitle = document.getElementById('selectTitle').value;
	var file = '';
	if(selectTitle!='0'){
		dojo.xhrPost({
			url: "trainingMailTemplateTitleSelect.do",
			content: {selectTitle:selectTitle},
			handleAs : "json",
			load: function(response, ioArgs) {
				if(response.title != ""){
					document.getElementById("title").value = response.title;
					document.getElementById("content").innerHTML = response.content;
					trainingMailTemplateView();
					//file = getMailTemplateFiles(response.fileList);
					//document.getElementById("divImportFile").innerHTML = file;
				}
			}
		});
	}else{
		document.getElementById("title").value = '';
		document.getElementById("content").innerHTML = '';
	}

}
function getMailTemplateFiles(files){
	var fileHTML = '';
	alert(files.length);
	for(i=0;i<files.length;i++){
		fileHTML += '<a href="javascript:eipFileDownload(\''+files[i].realName+'\',\''+files[i].name+'\',\'/eip2-trainingMail/\')">'+files[i].name+'</a><br>';
		//fileHTML +=	'<a href="javascript:eipImagesDelete(\''+files[i].realName+'\',\''+files[i].name+'\',\'/eip2-trainingMail/\',\'divImportFile\')" title="刪除「'+files[i].name+'」">';
		//fileHTML +=	'<img src="images/close.jpg" border="0">';
		//fileHTML +=	'</a><br>';
		fileHTML +=	'<input type="hidden" name="fileImages" value="'+files[i].name+'">';
		fileHTML +=	'<input type="hidden" name="realImages" value="'+files[i].realName+'">';
		fileHTML +=	'<input type="hidden" name="encodeImages" value="'+files[i].encodeName+'">';
	}
	return fileHTML;
}
function trainingMailTemplateView(){
	var content = document.getElementById("content").value;
	var startDate = document.getElementById("startDate").value;
	var startTime = document.getElementById("startTime").value;
	var endDate = document.getElementById("endDate").value;
	var endTime = document.getElementById("endTime").value;
	var room = document.getElementById("room").value;
	var cancelLimit = document.getElementById("cancelLimit").value;
	var tId = document.getElementById("tId").value;
		dojo.xhrPost({
			url: "trainingMailTemplateView.do",
			content: {
				tId:tId,
				content:content,
				startDate:startDate,
				startTime:startTime,
				endDate:endDate,
				endTime:endTime,
				room:room,
				cancelLimit:cancelLimit
			},
			handleAs : "json",
			load: function(response, ioArgs) {
				if(response.text != ""){
					//document.getElementById("title").value = response.title;
					document.getElementById("mailTemplateView").innerHTML = response.text;
					//file = getMailTemplateFiles(response.fileList);
					//document.getElementById("divImportFile").innerHTML = file;
				}
			}
		});

}
//====郵件範本管理 END====
function showDiv(id) {
   var div = document.getElementById(id);

   if(div.style.display == '' || div.style.display == 'block'){
        div.style.display = 'none';
   }
   else {
        div.style.display = 'block';
   }
}
//====自會議室點選連結進入教育訓練====
function trainingInitFromAsset(bookingId, token) {
	dojoAjaxHref("trainingInit.do?from=asset&bookingId=" + bookingId + "&token=" + token);
}
//手寫簽到-簽到表匯出
function trainingCheckInSignTable(tcbId) {
	//手寫簽到表
	var winSignTablePrint = window.open("trainingCheckInSignTable.do?tcbId=" + tcbId, "winStationeryPrint", "left=50,top=50,scrollbars=yes,resizable=yes");
	winSignTablePrint.focus();
}

function trainingCheckInSignExport(tcbId, type){
	window.open("trainingCheckInSignExport.do?tcbId="+tcbId+"&type=" + type);
}
function trainingApplyVideoMeetingSelect(tarId, action){
	if(document.getElementById("foodType1_"+tarId)!=null){
		if(action == 1){
			document.getElementById("foodType3_"+tarId).checked = true;
			document.getElementById("foodType1_"+tarId).disabled = true;
			document.getElementById("foodType2_"+tarId).disabled = true;
		}else if(action == 2){
			document.getElementById("foodType1_"+tarId).disabled = false;
			document.getElementById("foodType2_"+tarId).disabled = false;
		}

	}
}
function trainingApplyVideoMeetingSelect2(action){
	if(document.getElementById("foodType1")!=null){
		if(action == 1){
			document.getElementById("foodType3").checked = true;
			document.getElementById("foodType1").disabled = true;
			document.getElementById("foodType2").disabled = true;
		}else if(action == 2){
			document.getElementById("foodType1").disabled = false;
			document.getElementById("foodType2").disabled = false;
		}
	}
}
function trainingAddYoutubeLink() {
	var span = document.createElement("span");
	var now = Date.now();
	span.setAttribute("id", now);

	var delHref = document.createElement("a");
	delHref.setAttribute("href", "javascript:trainingRemoveLinkInfo(" + now + ")");

	var delImg = document.createElement("img");
	delImg.setAttribute("src", "images/delete.gif");

	delHref.appendChild(delImg);

	var trainingLinkContent = document.createElement("input");
	trainingLinkContent.setAttribute("type", "text");
	trainingLinkContent.setAttribute("name", "trainingYoutubeLinkContent");
	trainingLinkContent.setAttribute("placeholder", "影片編號");
	trainingLinkContent.setAttribute("size", "40");

	var linkLabel = document.createElement("label");
	linkLabel.setAttribute("for", "trainingYoutubeLinkContent");
	linkLabel.innerHTML = "網址　https://youtu.be/";


	var trainingLinkInfoContainer = document.getElementById("trainingYoutubeLinkContainer");
	span.appendChild(linkLabel);
	span.appendChild(trainingLinkContent);
	span.appendChild(delHref);
	span.appendChild(document.createElement("br"));
	trainingLinkInfoContainer.appendChild(span);

}
//確認出勤管理
function trainingShowupCheckFormShow(id, url){
	if(confirm("請至出勤管理功能中確認學員出席狀況確認後，將依規定覈實核給出席人員終身學習時數。")){
		trainingShowupCheckFormSubmit(id, url);
	}
}
function trainingShowupCheckFormSubmit(id, url){
	let tcbId = id;
	let fromPage = 'trainingExpireList';
	let param = "tcbId=" + tcbId + "&fromPage=" + fromPage + "&showupCheck=true";
	document.getElementById("tdTrainingInitTop").style.display = "none";
	dojoAjaxHref(url+".do?" + param, "divTrainingInitBottom");
}

//結訓作業上傳時數至人事總處
function trainingCertifyUpload(tcbId) {
	if (confirm("確認上傳學習時數至人事行政總處?")) {
		dojo.xhrPost({
			url: "trainingCertifyUpload.do",
			handleAs : "json",
			content: {
				tcbId: tcbId,
			},
			load: function (response, ioArgs) {
				if (response.success) {
					alert("儲存成功。");
					if(typeof trainingExpireSearchList == "function"){
						trainingExpireSearchList();
					} else{
						trainingExpireList();
					}
				} else {
					alert(response.returnMsg);
				}
			}
		});
	}
}
function trainingCertifyUploadLogList(tcbId) {
	eipDialogPopup("trainingCertifyUploadLogList.do?tcbId=" + tcbId, "時數上傳紀錄");
}
function trainingCertifyUploadLogDownload(id) {
	window.open("trainingCertifyUploadLogDownload.do?id=" + id);
}
//====數位學習平台 START====
//====課程編輯====
function trainingVideoEditMain(tId,classType,type) {
	if (classType == '' || classType == undefined)
		classType = 4;
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	var param = "tId=" + tId + "&classType=" + classType + "&type=" + type;
	dojoAjaxHref("trainingVideoEditMain.do?" + param, "divTrainingInitBottom");
}
function trainingVideoClassShow(){
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var param = "tId=" + tId;
	dojoAjaxHref("trainingVideoClassMain.do?" + param, "tabTrainingVideoClass");
}
function trainingVideoChapterShow(){
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var classType = theEditForm.classType.value;
	var param = "tId=" + tId  + "&classType=" + classType;
	if (tId == "") {
		alert("請先輸入「基本資料」。");
		trainingVideoEditMain(tId, classType);
	} else {
		dojoAjaxHref("trainingVideoChapterMain.do?" + param, "tabTrainingVideoChapter");
	}
}
function trainingVideoQuestionaryShow(){
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var tcbId = theEditForm.tcbId.value;
	var classType = theEditForm.classType.value;
	var param = "tId=" + tId  + "&classType=" + classType + "&tcbId=" + tcbId;
	if (tId == "") {
		alert("請先輸入「基本資料」。");
		trainingVideoEditMain(tId, classType);
	} else {
		dojoAjaxHref("trainingVideoQuestionaryMain.do?" + param, "tabTrainingVideoQuestionary");
	}
}
//====課程查詢====
function trainingVideoRelationClassSelect(){
	var par = "isMultiSelect=N";
	par = par + "&excuteFunction=classBranchSelect";
	par = par + "&topJavaDo=trainingPupClassSearch.do";
	par = par + "&topParam=";
	par = par + "&bottomJavaDo=trainingPupClassSearchList.do";
	par = par + "&bottomParam=";
	eipDialogPopup("trainingPupIndex.do?"+par+"", "選擇課程");
	//isMultiSelect 是否多選 Y/N
	//userRole 使用者身份 
	//excuteFunction 回傳function
	
	//topParam //例 "id=1&type=0" //上方DIV JAVA參數
	//topJavaDo //例 "trainingClassSearch.do" //上方DIV JAVA.DO
	//bottomParam //下方DIV JAVA參數
	//bottomJavaDo //下方DIV JAVA.DO
}
//課程查詢窗回傳課程資料
/*function classBranchSelect(tcbId, className) {
	var classNameTextSpan = document.getElementById("relationClass");
	classNameTextSpan.innerHTML = className ;
	document.getElementById("tcbId").value = tcbId;
	eipDialogClose();
}*/
function classBranchSelect(tcbId, className) {
  // 取得名稱為 classNameTextSpan 的 span 元素
  const classNameTextSpan = document.querySelector('#relationClass');

  // 讀取 classNameTextSpan 中現有的值
  let selectedClasses = [];
  const classSpans = classNameTextSpan.querySelectorAll('span');
  for (let i = 0; i < classSpans.length; i++) {
    selectedClasses.push({
      tcbId: classSpans[i].nextSibling.value,
      className: classSpans[i].textContent
    });
  }

  // 建立課程名稱的 span 元素
  const classSpan = document.createElement('span');
  classSpan.textContent = className;

  // 建立刪除按鈕的 a 元素
  const deleteBtn = document.createElement('img');
  deleteBtn.setAttribute("src", "images/close.jpg");
  deleteBtn.addEventListener("click", function() {
    removeRelationClass(this);
  });

  // 建立隱藏欄位儲存 tcbId
  const tcbIdInput = document.createElement('input');
  tcbIdInput.type = 'hidden';
  tcbIdInput.name = 'relationClass';
  tcbIdInput.value = tcbId;

  // 將課程名稱、刪除按鈕、及 tcbId 隱藏欄位加入到 span 元素中
  classNameTextSpan.appendChild(classSpan);
  classNameTextSpan.appendChild(deleteBtn);
  classNameTextSpan.appendChild(tcbIdInput);
  classNameTextSpan.appendChild(document.createElement("br"));

  // 將課程加入到 selectedClasses 陣列中
  selectedClasses.push({
    tcbId: tcbId,
    className: className
  });

}
function removeRelationClass(item) {
    // 取得要刪除的課程名稱和 tcbId 的兄弟節點
    const classSibling = item.previousSibling;
    const tcbIdSibling = item.nextSibling;
    const brSibling = item.nextSibling.nextSibling;

    // 將要刪除的課程名稱和 tcbId 的兄弟節點一起刪除
    item.parentNode.removeChild(classSibling);
    item.parentNode.removeChild(tcbIdSibling);
    item.parentNode.removeChild(brSibling);
    item.parentNode.removeChild(item);

    return false;
}
//====儲存課程資料====
function trainingVideoClassSave(itemNo) {
	var colorCode = '#ffffb3';
	var theForm = document.getElementById("trainingMasterForm");
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	var classType = theEditForm.classType.value;
	var govCertify = get_radio_value("govCertify", "1");
	var techCertify = get_radio_value("techCertify", "1");
	var techCertifyCount = get_checkbox_count("trainingTechCertify");
	if (itemNo == '' && tId != '') {
		//新增後修改
		itemNo = tId;
	}
	if (theForm.className.value == "") {
		alert("請輸入「課程名稱」。");
		$('.musthave').css('background-color', colorCode);
		theForm.className.focus();
	} else if (theForm.publishDept.value == "") {
		alert("請輸入「主辦機關/單位」。");
		$('.musthave').css('background-color', colorCode);
		theForm.publishDept.focus();
	} else if (govCertify == "1" && theForm.certifyDegree.value == "") {
		alert("請輸入「學位學分」。");
	} else if (govCertify == "1" && theForm.certifyClassType.value == "") {
		alert("請輸入「課程類別代碼」。");
	} else if (govCertify == "1" && theForm.certifyLocation.value == "") {
		alert("請輸入「上課縣市」。");
	} else if (govCertify == "1" && theForm.certifyPeriod.value == "") {
		alert("請輸入「期別」。");
	} else if (govCertify == "1" && !checkPositiveNumber(theForm.certifyPeriod, "期別", "GT")) {
	} else if (govCertify == "1" && theForm.certifyUnit.value == "") {
		alert("請輸入「訓練總數單位」。");
	} else if (theForm.eipTrainingTechCertify.value == "TRUE" && techCertify == "1" && techCertifyCount == 0) {
		alert("請勾選「適用科別」。");
	} else if (theForm.eipId.value == 'swcb' && tId=='' && (theForm.publishDn.value=='' || theForm.publishDn.value.indexOf('vender') !== -1) && theForm.userDn.value.indexOf('vender') !== -1){
		alert("廠商開課，請指定「局內」承辦人。");
	} else if(document.getElementById("videoPassTime").value == "") {
		alert("請輸入「觀看時數」。");
		$('.musthave').css('background-color', colorCode);
		document.getElementById("videoPassTime").focus();
	} else if (isNaN(document.getElementById("videoPassTime").value)) {
		alert("「觀看時數」欄位必須為數字。");
		document.getElementById("videoPassTime").focus();
	} else {
		$('.musthave').css('background-color', '');
		document.getElementById("trainingVideoClassSaveBtn").value = "儲存中...";
		document.getElementById("trainingVideoClassSaveBtn").disabled = true;
		document.getElementById("trainingVideoClassNextBtn").disabled = true;
		document.getElementById("trainingVideoClassResetBtn").disabled = true;
		
		try {
			dojo.xhrPost({
				url : "trainingVideoClassSave.do",
				content : {
					itemNo : itemNo,
					classType : classType
				},
				form : theForm,
				handleAs : "json",
				load : function(response, ioArgs) {
					
					try {
						document.getElementById("tId").value = response.tId;
						document.getElementById("tcbId").value = response.tcbId;
						document.getElementById("classType").value = response.classType;
						if (response.responseStr.indexOf("成功") != -1) {
							document.getElementById("trainingVideoClassSaveBtn").value = "儲存";
							document.getElementById("trainingVideoClassSaveBtn").disabled = false;
							document.getElementById("trainingVideoClassNextBtn").disabled = false;
							document.getElementById("trainingVideoClassResetBtn").disabled = false;
							alert("請繼續編輯教材，以完成開課。");
							changTabSelect("tabTrainingMain", "tabTrainingVideoChapter");
						}else{
							alert(response.responseStr);
						}
					} catch (e) {
						changTabSelect("tabTrainingMain", "tabTrainingVideoChapter");
						logMyErrors(e) // 把例外物件傳給錯誤處理器
					}
				}
			});
		} catch (e) {
			changTabSelect("tabTrainingMain", "tabTrainingVideoChapter");
			logMyErrors(e) // 把例外物件傳給錯誤處理器2
		}
	}
}
function trainingVideoChapterList() {
	dojoAjaxHref("trainingVideoChapterList.do?" + dojo.formToQuery("trainingEditForm"), "divTrainingVideoChapterList");
}
function trainingVideoChapterSave(){
	var theForm = document.getElementById("trainingEditForm");
	var chapterId = document.getElementById("chapterId").value;
	var chpaterTitle = document.getElementById("chpaterTitle").value;

	if (chpaterTitle=="") {
		alert("請輸入章節標題");
		return;
	}

	dojo.xhrPost({
			url : "trainingVideoChapterSave.do",
			form : theForm,
			content : {
				chapterId:chapterId,
			chpaterTitle : chpaterTitle
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				if (response.success){
					//alert(response.returnMsg);
					document.getElementById("chpaterTitle").value = '';
					trainingVideoChapterList();
					trainingVideoChapterNew();
				}else{
					alert(response.returnMsg);
				}
			}
		});
}

function initTrainingVideoChapterListSortableTable(){
	$( "#accordionCourse" ).sortable({
		stop: function(event, ui) {
			let arrayData = $('#accordionCourse').sortable('toArray', { attribute: "data-id" } );
			changeTrainingVideoChapterListSort(arrayData);
		}
	});

	$('div[name="list[]"]').sortable({
		connectWith: $('div[name="list[]"]'),
		items: ".accordion-body",
		update: function (event, ui){
			let id = this.id;
			let chapterID = $("#"+id).attr("data-id");
			let partIDs = $(this).sortable('toArray', { attribute: "data-id" } );

			let data = {
				chapterID: chapterID,
				partIDs: partIDs,
			};

			dataList.push(data);
		},
		start: function (event, ui){
			dataList = [];
		},
		stop: function( event, ui ) {
			console.log(JSON.stringify(dataList));
			changeTrainingVideoPartListSort(dataList)
		},
	});

}

function trainingVideoChapterNew(){
	document.getElementById("chapterTitleSpan").innerHTML = '新增章節';
	document.getElementById("chapterId").value = '';
	document.getElementById("chpaterTitle").value = '';
	document.getElementById("saveChapterBtn").innerHTML = '新增';
	document.getElementById("partDiv").style.display = 'none';
	document.getElementById("attachmentDiv").style.display = 'none';
	document.getElementById("batchUploadVideoDiv").style.display = 'none';
	document.getElementById("addChapterBtn").style.display = 'none';
}
function trainingVideoChapterSelect(id,title){
	document.getElementById("chapterTitleSpan").innerHTML = '編輯章節';
	document.getElementById("chapterId").value = id;
	document.getElementById("chpaterTitle").value = title;
	document.getElementById("saveChapterBtn").innerHTML = '儲存';
	document.getElementById("partDiv").style.display = 'block';
	document.getElementById("attachmentDiv").style.display = 'none';
	document.getElementById("batchUploadVideoDiv").style.display = 'block';
	document.getElementById("addChapterBtn").style.display = 'block';
	trainingVideoPartNew();
}
function trainingVideoPartNew(){
	document.getElementById("partTitleSpan").innerHTML = '新增節點';
	document.getElementById("partId").value = '';
	document.getElementById("partTitle").value = '';
	document.getElementById("savePartBtn").innerHTML = '新增';
	document.getElementById("partDiv").style.display = 'block';
	document.getElementById("attachmentDiv").style.display = 'none';
	document.getElementById("addPartBtn").style.display = 'none';

	// 隱藏 和清除 上傳檔案的UI
	document.getElementById("videoFileListDiv").style.display = 'none';
	$('#file').fileinput('enable');
	$('#file').fileinput('reset');

}
function trainingVideoPartSelect(chapterId,chapterTitle,id,title, fileName, realName){
	trainingVideoChapterSelect(chapterId,chapterTitle);
	document.getElementById("partTitleSpan").innerHTML = '編輯節點';
	document.getElementById("partId").value = id;
	document.getElementById("partTitle").value = title;
	document.getElementById("savePartBtn").innerHTML = '儲存';
	document.getElementById("partDiv").style.display = 'block';
	// document.getElementById("attachmentDiv").style.display = 'block';	// 批次新增 (暫時不開放)
	document.getElementById("batchUploadVideoDiv").style.display = 'none';
	document.getElementById("addPartBtn").style.display = 'block';

	if (fileName!==""){
		$('#file').fileinput('disable');
		document.getElementById("videoFileListDiv").style.display = 'block';
	} else {
		$('#file').fileinput('enable');
		document.getElementById("videoFileListDiv").style.display = 'none';
	}

}
function trainingVideoPartSave(){

	if ($("#partTitle").val()==""){
		alert("請輸入節點標題")
		return;
	}

	var theForm = document.getElementById("partForm");
		dojo.io.iframe.send({
			form: theForm,
			url: "trainingVideoPartSave.do",
			handleAs: "json", 
		}).then(function(data) {
			if(data.success){
				alert(data.returnMsg);
				// theForm.reset();
				let chapterId = $("#chapterId").val()
				let chapterTitle = $("#chpaterTitle").val()
				let partId = data.partId;
				let partTitle = data.partTitle;
				let fileName = data.fileName;
				let realName = data.realName;
				trainingVideoPartSelect(chapterId,chapterTitle,partId,partTitle, fileName, realName);
				trainingVideoChapterList();
				$('#file').fileinput('reset');
			}else{
				alert(data.returnMsg);
			}
        });
}
function trainingVideoAttachmentZipSave(){
	var theForm = document.getElementById("zipPartForm");
	var tvpId = document.getElementById("partId").value;
	const fileInput = document.getElementById('file2');

	if (fileInput.files.length==0){
		alert("請選擇上傳Zip檔案");
		return;
	}

	const file = fileInput.files[0];
	const fileName = file.name;
	const fileExt = fileName.substr(fileName.lastIndexOf('.') + 1).toLowerCase();

	if (fileExt === 'zip') {
		dojo.io.iframe.send({
			form: theForm,
			url: "trainingVideoAttachmentZipSave.do",
			content: {
				tvpId: tvpId
			},
			handleAs: "json",
		}).then(function(data) {
			if(data.success){
				theForm.reset();
				alert(data.returnMsg);
			}else{
				alert(data.returnMsg);
			}
		});
	} else {
		alert("請上傳.zip檔案");
	}
}
function trainingVideoAttachmentSave(tvpId){
	let filename = document.getElementById("videoAttachFile");
	if(filename.files.length == 0){
		alert("請選擇上傳檔案")
		return;
	}

	let ext = ["pdf"];
	let isRight = checkFileExtension("videoAttachFile", ext);
	if (!isRight){
		alert("上傳檔案格式不正確");
		return;
	}

	var theForm = document.getElementById("fileForm");
	dojo.io.iframe.send({
		form: theForm,
		url: "trainingVideoAttachmentSave.do",
		content: {
			tvpId: tvpId
		},
		handleAs: "json",
	}).then(function(data) {
		if(data.success){
			//alert(data.returnMsg);
			trainingVideoAttachmentEdit(data.id,data.title);
		}else{
			alert(data.returnMsg);
		}
	});
}
function trainingVideoUrlSave(tvpId){


	var url = document.getElementById("url").value;

	if (url==""){
		alert("請輸入網頁連結");
		return;
	}

	dojo.xhrPost({
		url : "trainingVideoUrlSave.do",
		content : {
			url:url,
			tvpId:tvpId
		},
		handleAs : "json",
		load : function(response, ioArgs) {
			if (response.success){
				//alert(response.returnMsg);
				trainingVideoAttachmentEdit(response.id,response.title);
			}else{
				alert(response.returnMsg);
			}
		}
	});
}
function trainingVideoAttachmentDel(tvpId,attId){
		dojo.xhrPost({
			url : "trainingVideoAttachmentDel.do",
			content : {
				tvpId:tvpId,
				attId:attId
			},
			handleAs : "json",
			load : function(response, ioArgs) {
				if (response.success){
					//alert(response.returnMsg);
					trainingVideoAttachmentEdit(response.id,response.title);
				}else{
					alert(response.returnMsg);
				}
			}
		});
}
function trainingVideoBefVoteEdit(){
	var tId = document.getElementById("tId").value;
	var tcbId = document.getElementById("tcbId").value;
	trainingBefVoteEdit(tcbId, true);
}
function trainingVideoAftVoteEdit(){
	var tId = document.getElementById("tId").value;
	var tcbId = document.getElementById("tcbId").value;
	trainingAftVoteEdit(tcbId, true, tId);
}
function trainingVideoTestVoteEdit(){
	var tId = document.getElementById("tId").value;
	var tcbId = document.getElementById("tcbId").value;
	trainingTestVoteEdit(tcbId, true, tId);
}
function trainingVideoAttachmentEdit(id,title){
	eipDialogPopup("trainingVideoAttachmentEdit.do?tvpId=" + id, title + "-管理教材");
}
function trainingVideoEditQuestionaryBack(){
	var tId = document.getElementById("tId").value;
	dojoAjaxHref("trainingInit.do?tId=" + tId);
}
function trainingVideoSubmit() {
	var theEditForm = document.getElementById("trainingEditForm");
	var tId = theEditForm.tId.value;
	if (confirm("確定開課？")) {
		document.getElementById("trainingPreviewSubmitBtn").value = "儲存中...";
		document.getElementById("trainingPreviewPreBtn").disabled = true;
		document.getElementById("trainingPreviewSubmitBtn").disabled = true;
		dojo.xhrPost({
			url : "trainingVideoSubmit.do",
			content : {
				tId : tId
			},
			load : function(response, ioArgs) {
				//alert(response);
				var responseDialog = new dijit.Dialog({
					title : "開課結果",
					content : response,
					style : "font-size:12pt;width: 400px;font-family:微軟正黑體;word-break: break-all"
				});
				responseDialog.show();
				if (response.indexOf("成功") != -1) {
					trainingIngList();
					/*dojo.xhrPost({
						url : "trainingSend2Subscribe.do",
						content : {
							tId : tId
						},
						load : function(response, ioArgs) {
							//alert(response);
						}
					});*/
				} else {
					document.getElementById("trainingPreviewSubmitBtn").value = "確定開課";
					document.getElementById("trainingPreviewPreBtn").disabled = false;
					document.getElementById("trainingPreviewSubmitBtn").disabled = false;
				}
			}
		});
	}
}
function trainingVideoClassSearchForm(){
	document.getElementById("tdTrainingInitTop").style.display = "none";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dojoAjaxHref("trainingVideoClassSearchForm.do", "divTrainingInitBottom");
}
function trainingVideoClassSearchList() {
	/*var sdate = document.getElementById("trainingSearchSDate").value;
	var edate = document.getElementById("trainingSearchEDate").value;

	if (sdate > edate) {
		alert("抱歉！結束日期必須比起始日期晚，請重新確認。");
	} else {
		dijit.byId("divTrainingInitBottom").set("href", "trainingVideoClassSearchList.do?" + dojo.formToQuery("trainingClassSearchForm"));
	}*/
	dijit.byId("divTrainingVideoClassSearchList").set("href", "trainingVideoClassSearchList.do?" + dojo.formToQuery("trainingVideoClassSearchForm"));
}

function trainingVideoApplyForm() {
	dojoAjaxHref("trainingVideoApplyForm.do", "tabTrainingVideoClass");
}

function trainingVideoCourseDetail(linkFrom, classId, branchId) {
	var param = "linkFrom="+ linkFrom +"&classId=" + classId + "&branchId=" + branchId;
	eipDialogPopup("trainingVideoCourseDetail.do?" + param, "數位課程資訊");
}

function trainingShareVideoClassQrCode(classId, branchId) {
	var param = "classId=" + classId + "&branchId=" + branchId;
	eipDialogPopup("trainingShareVideoClassQrCode.do?" + param, "數位課程分享 QR Code");
}

function trainingEntityApplyList() {
	dojoAjaxHref("trainingApplyList.do?classType=1", "tabTrainingClass");
}

function trainingVideoApplyList() {
	dijit.byId("trainingVideoApplyList").set("href", "trainingApplyList.do?classType=4&" + dojo.formToQuery("trainingVideoApplyForm"));
}

function trainingVideoStudyRecordSearchList() {
	document.getElementById("tdTrainingInitTop").style.display = "block";
	document.getElementById("tdTrainingInitBottom").style.display = "block";
	dijit.byId("divTrainingInitBottom").set("href", "trainingVideoStudyRecordSearchList.do?" + dojo.formToQuery("trainingVideoStudyRecordSearchForm"));
}

function trainingVideoStudyRecordSearchListPage(pageNo) {
	dojoAjaxHref("trainingVideoStudyRecordSearchList.do?page=" + pageNo + "&" + dojo.formToQuery("trainingVideoStudyRecordSearchForm"), "divTrainingInitBottom");
}

function trainingGovCertifyList2() {
	const dataType = document.getElementById('mainClass').value;
	dojo.xhrPost({
		url: "trainingGovCertifyList2.do",
		handleAs: "json",
		content: {
			dataType: dataType
		},
		load: function (response, ioArgs) {
			var dom = document.getElementById("subClass");
			for (let i = 1; i < dom.length; i++) {
				dom.remove(i);
				i--;
			}
			if (response==null) return;
			for (let value of response.values()) {
				const option = document.createElement("option");
				option.value = value.id;
				option.text = value.categoryName;
				dom.add(option);
			}
		}
	});
}

function openVideo(classBranchID) {
	window.open("trainingVideoViewVideo.do?classBranchID="+classBranchID);
}

/**
 * @param uploadField : 欄位 ID
 * @param extArray : 附檔名 Array (例: ["mp4", "jpg"])
 * @returns {boolean}
 */
function checkFileExtension(uploadField, extArray) {
	var fileObj = document.getElementById(uploadField);
	let fileArray = fileObj.files;

	var isRight = true;
	for (var i = 0; i < fileArray.length; i++) {
		let filename = fileArray[i].name.toLowerCase();
		var fileExt = filename.substring(filename.lastIndexOf('.')+1);
		if (extArray.indexOf(fileExt) < 0) {
			isRight = false;
		}
	}

	return isRight;
}
//====數位學習平台 END====