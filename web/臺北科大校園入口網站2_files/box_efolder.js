//====點選上方「網路文件夾」========
function efolderMain(initFolderDn){
	if(initFolderDn == undefined)
		dojoAjaxHref("efolderMain.do");
	else
		dojoAjaxHref("efolderMain.do?initFolderDn="+initFolderDn);
}
function efolderRecycleList(){
	dojoAjaxHref("efolderList.do?searchKey=[efolderRecycle]", "divEfolderContent");
}
//=====點選「新資料夾」或「重新命名」======
function efolderEdit(efolderDn, parentDn, title){
	if(efolderDn == ""){
		if(document.getElementById("dialogModal")){
			dialogShow("efolderEdit.do?parentDn=" + encodeURIComponent(parentDn), title, "modal-sm");
		}else{
			eipDialogPopup("efolderEdit.do?parentDn=" + encodeURIComponent(parentDn), title);
		}
	}else{
		if(document.getElementById("dialogModal")){
			dialogShow("efolderEdit.do?efolderDn=" + encodeURIComponent(efolderDn), title, "modal-sm");
		}else{
			eipDialogPopup("efolderEdit.do?efolderDn=" + encodeURIComponent(efolderDn), title);
		}
	}
}
//==========================for管理者==========================
//====顯示第一層文件夾清單========
function efolderTypeList(type){
	var urllink;
	if(type == 1 || type == 2 || type == 4){
		urllink = "efolderTypeList.do";
	}else if(type == 3){
		urllink = "efolderUnuseList.do";
	}
	dojoAjaxHref(urllink + "?type=" + type + "&init=");
}
//=====點選「確定新增」公用文件夾=======
function efolderTypeSave(){
	var folderName = document.getElementById("efolderName_zh_TW") ? document.getElementById("efolderName_zh_TW") : document.getElementById("efolderName");
	if(folderName.value == ""){
		alert("請輸入「資料夾名稱」！");
		folderName.focus();
	}else{
		var re = /[\\:\/\*\?"<>\|]+/g;
		if(re.test(folderName.value)){
			alert("名稱不可包含 \\ : / * ? \" < > | 等字元");
			folderName.focus();
		}else{
			dojo.xhrPost({ 
				url : "efolderTypeSave.do",
				form: "efolderEditForm",
				load : function(response, ioArgs){
					dijit.byId("floatingBoxParentContainer").refresh();
					hidePopupLayer();
				}
			});
		}
	}
}
//=====顯示版主清單======
function efolderTypeMasterList(efolderDn, folderName){
	nbgDialogPopup("efolderTypeMasterList.do?efolderDn=" + encodeURIComponent(efolderDn), folderName + " 版主列表");
}
//====點選「新增版主」時，開啟組織樹====
function efilderTypeMasterAddWin(efolder_dn){
	document.getElementById("efolderDn").value = efolder_dn;
	eipDialogPopup('efolderTypeMasterTree.do','選擇版主');
}
//=====點選組織節點 for 選「版主」========
function efolderTypeMasterClick(org_type, org_name, org_dn){
	//if(org_type != "PERSON"){
	if(org_type == "OU"){
		//====點選非人=====
		alert("請選擇「人員」為版主。");
	}else{
		//====關掉POP視窗=======
		hidePopupLayer();
		efolderTypeMasterAdd(org_dn);
	}
}
//======新增版主=========
function efolderTypeMasterAdd(master_dn){
	var efolder_dn = document.getElementById("efolderDn").value;
	dojo.xhrPost({ 
		url : "efolderTypeMasterAdd.do",
		content: {efolderDn: efolder_dn, masterDn: master_dn},
		load : function(response, ioArgs){
			dijit.byId("nbgDialog").refresh();
			if(dijit.byId("divEfolderContent"))
				dijit.byId("divEfolderContent").refresh();
		}
	});
}
//======刪除版主=========
function efolderTypeMasterDel(efolder_dn,master_dn){
	dojo.xhrPost({ 
		url : "efolderTypeMasterDel.do",
		content: {efolderDn: efolder_dn, masterDn: master_dn},
		load : function(response, ioArgs){
			dijit.byId("nbgDialog").refresh();
			if(dijit.byId("divEfolderContent"))
				dijit.byId("divEfolderContent").refresh();
		}
	});
}
//====首頁公佈========
function efolderFilePublish(efolder_dn, publish, mgr){
	if(confirm((publish == "FALSE") ? "是否確定要「公佈」此檔案？" : "是否確定要「取消公佈」此檔案？")){
		dojo.xhrPost({ 
			url: "efolderFilePublish.do",
			content: {efolderDn: efolder_dn, publish: publish, mgr: mgr},
			load: function(response, ioArgs){
				if(dijit.byId("divEfolderContent"))
					dijit.byId("divEfolderContent").refresh();
				if(dijit.byId("eipDialog").open)
					dijit.byId("eipDialog").refresh();
			}
		});
	}
}
function efolderPublishMore(){
	if(dijit.byId("div_docContent")){
		document.getElementById("div_docContent").style.overflow = 'auto';
		dijit.byId("div_docContent").set("href", "efolderBox.do?more=true");
	}
	if(document.getElementById("frameStanddoc"))
		document.getElementById("frameStanddoc").src = "efolderBox.do?more=true";
}
function efolderBackupDownload(folder, dn){
	var efolderZipMgs = "系統將以壓縮檔方式，下載「" + folder + "」下所有檔案與資料夾。\n";
	efolderZipMgs += "若檔案較多或較大，需要花費較長時間，敬請耐心等候！";
	if(confirm(efolderZipMgs)){
		window.open("efolderZipDownload.do?dn="+encodeURIComponent(dn));
	}
}
function efolderDownload(){
	var efolderZipMgs = "系統將以壓縮檔方式，下載所有檔案與資料夾。\n";
	efolderZipMgs += "若檔案較多或較大，需要花費較長時間，敬請耐心等候！";
	if(confirm(efolderZipMgs)){
		var theForm = document.getElementById("fileItemForm");
		theForm.action = "efolderZipDownload.do";
		theForm.submit();
	}
}
//====檢查掃毒狀態========
function efolderScan(showName, realName, filePath, dn){
	dojo.xhrPost({ 
		url : "efolderScan.do",
		content: {dn: dn},
		handleAs : "json",
		load : function(response, ioArgs){
			if(response.returnMsg != null && response.returnMsg != ""){
				alert(response.returnMsg);
			}
			if(response.success){
				efolderFileDownload(showName, realName, filePath, dn);
			}
		}
	});
}
function efolderFileDownload(fileName, realName, filePath, efolder_dn){
	var theForm = document.downloadForm;
	var tmpname = fileName.toLowerCase();
	if(tmpname.lastIndexOf(".exe") == (fileName.length - 4)
		|| tmpname.lastIndexOf(".msi") == (fileName.length - 4)
		|| tmpname.lastIndexOf(".bat") == (fileName.length - 4)
		|| tmpname.lastIndexOf(".com") == (fileName.length - 4))
		theForm.target = "_self";
	else
		theForm.target = "_blank";
	theForm.realname.value = realName;
	theForm.downloadName.value = fileName;
	theForm.downloadPath.value = filePath;
	var input1 = document.createElement("INPUT");
	input1.setAttribute("type", "hidden");
	input1.setAttribute("name", "fileDn");
	input1.setAttribute("value", efolder_dn);
	theForm.appendChild(input1);
	theForm.action = "fileDownloadTwo/" + fileName;
	theForm.submit();
	theForm.removeChild(input1);
	dojo.xhrPost({
		url: "efolderFileDownload.do",
		content: {efolderDn: efolder_dn},
		load: function(response, ioArgs){

		}
	});
}
//====檢查掃毒狀態========
function efolderScanCheck(dn){
	dojo.xhrPost({ 
		url : "efolderScan.do",
		content: {dn: dn},
		handleAs : "json",
		load : function(response, ioArgs){
			if(response.returnMsg != null && response.returnMsg != ""){
				alert(response.returnMsg);
			}
			if(response.success){
				efolderFileDownloadCheck(dn);
			}
		}
	});
}
function efolderFileDownloadCheck(efolder_dn){
	dojo.xhrPost({
		url: "efolderFileDownloadCheck.do",
		content: {dn: efolder_dn},
		handleAs : "json",
		load: function(response, ioArgs){
			console.log(response);
			var theForm = document.downloadForm;
			var fileName = response.fileName.toLowerCase();
			if(fileName.lastIndexOf(".exe") == (fileName.length - 4)
				|| fileName.lastIndexOf(".msi") == (fileName.length - 4)
				|| fileName.lastIndexOf(".bat") == (fileName.length - 4)
				|| fileName.lastIndexOf(".com") == (fileName.length - 4))
				theForm.target = "_self";
			else
				theForm.target = "_blank";
			theForm.realname.value = response.realName;
			theForm.downloadName.value = response.fileName;
			theForm.downloadPath.value = response.filePath;
			var input1 = document.createElement("INPUT");
			input1.setAttribute("type", "hidden");
			input1.setAttribute("name", "fileDn");
			input1.setAttribute("value", efolder_dn);
			theForm.appendChild(input1);
			theForm.action = "fileDownloadTwo/" + response.fileName;
			theForm.submit();
			theForm.removeChild(input1);
		}
	});
}
function efolderFileFetch(ecdn, fileName){
	var theForm = document.downloadForm;
	// 暫存原本的 method
    var originalMethod = theForm.method;
	theForm.action = "fileFetch/" + fileName;
	theForm.target = "_blank";
	//清空欄位，避免上次下載的資料殘留
	theForm.downloadPath.value= "";
	theForm.realname.value = "";
	document.getElementsByName("ecdn").forEach(el => el.remove());
	var input1 = document.createElement("INPUT");
	input1.setAttribute("type", "hidden");
	input1.setAttribute("name", "ecdn");
	input1.setAttribute("value", ecdn);
	theForm.appendChild(input1);
	// 改成 GET 方法
    theForm.method = "get";
	theForm.submit();
	theForm.removeChild(input1);
	// 恢復原本的 method
    theForm.method = originalMethod;
}
function efolderFileDownloadCountMain(){
	dojoAjaxHref("efolderFileDownloadCountMain.do");
}
function efolderFileDownloadCountList(){
	if(document.getElementById("number").value.replace(/[\s　]+/g, "")=='' || isNaN(document.getElementById("number").value)){
		alert("顯示筆數請填數字不得為空白！");
	}else{
		document.getElementById("divFileDownloadCountList").innerHTML = "<table boder='0'><tr><td><img src='images/loading2.gif' border='0'/></td><td style='font-size:18px'>資料統計中，請稍候...</td></tr></table>";
		dojo.xhrPost({
			url: "efolderFileDownloadCountList.do",
			form: "fileDownloadCountForm",
			load: function(response, ioArgs){
				document.getElementById("divFileDownloadCountList").innerHTML = response;
			}
		});
	}
}
function efolderQuotaCls(){
	if(confirm("清除後預設容量為參數設定值，\n確定要清除非自訂的資料夾容量？")){
		document.getElementById("btnqQuotaCls").disabled = true;
		dojo.xhrPost({ 
			url: "efolderQuotaCls.do",
			load: function(response, ioArgs){
				alert(response);
				document.getElementById("btnqQuotaCls").disabled = false;
			}
		});
	}
}
//====網路文件夾備份========
function efolderBackupIndex(){
	dojoAjaxHref("efolderBackupIndex.do");
}
//====點選「搜尋」========
function efolderFolderSearchForm(efolder_dn){
	if(document.getElementById("dialogModal")){
		var btn = document.createElement("button");
		btn.setAttribute("type", "button");
		btn.setAttribute("class", "btn correct-btn");
		btn.setAttribute("id", "btnEfolderSearch");
		btn.setAttribute("onClick", "efolderFolderSearch()");
		var text = document.createTextNode("搜尋");
		btn.appendChild(text);
		dialogShow("efolderFolderSearchForm.do?efolderDn="+encodeURIComponent(efolder_dn), "進階搜尋條件", "", "", "", btn.outerHTML);
	}else{
		eipDialogPopup("efolderFolderSearchForm.do?efolderDn="+encodeURIComponent(efolder_dn), document.getElementById("searchTitleMsg").value.escape());
	}
}
//====確定「搜尋」========
function efolderFolderSearch(){
	var theKey = document.getElementById("searchKey");
	if(theKey.value.replace(/[\s　]+/g, "") == "" && !document.getElementById("searchRange").checked){
		alert("請輸入「關鍵字」或啟用「修改日期」。");
	}else{
		if(!document.getElementById("searchRange").checked){
			document.getElementById("sDate").value = "";
			document.getElementById("eDate").value = "";
		}
		var url = "efolderList.do?" + dojo.formToQuery("efolderSearchForm");
		dijit.byId("divEfolderContent").set("href", url);
		hidePopupLayer();
	}
}
// 顯示文件公布
function efolderBox(){
	eipDialogPopup("efolderBox.do","文件公布");
}
// 點選「上傳檔案」
function efolderFileUploadForm(efolder_dn){
	if(document.getElementById("dialogModal")){
		dialogShow("efolderFileUploadForm.do?efolderDn=" + encodeURIComponent(efolder_dn), document.getElementById("eipUploadMgs") ? document.getElementById("eipUploadMgs").value : "上傳檔案");
	}else{
		eipDialogPopup("efolderFileUploadForm.do?efolderDn=" + encodeURIComponent(efolder_dn), document.getElementById("eipUploadMgs") ? document.getElementById("eipUploadMgs").value : "上傳檔案");
	}
}
//點選「上傳資料夾」
function efolderUploadForm(efolder_dn){
	if(document.getElementById("dialogModal")){
		dialogShow("efolderFileUploadForm.do?efolderDn=" + encodeURIComponent(efolder_dn) + "&type=folder", "上傳資料夾");
	}else{
		eipDialogPopup("efolderFileUploadForm.do?efolderDn=" + encodeURIComponent(efolder_dn) + "&type=folder", "上傳資料夾");
	}
}
//===上傳ZIP===
function efolderZipUploadForm(efolderDn){
	//2018/07/03加註訊息統醒使用者
	eipDialogPopup("fileUploadForm.do?otherParam=" + encodeURIComponent(efolderDn) + "&jscript=efolderZipUpload()&shtml=" + encodeURIComponent("<b style='font-size:13pt; color:red;'>注意！ZIP壓縮檔上傳後系統會自動解壓縮，請確認後再上傳檔案</b>"), "請上傳ZIP壓縮檔");
}
function efolderZipUpload(){ //請勿搬移至js_efolderMain.jsp內，否則舊IE無法上傳
	var fileName = document.getElementById("filename").value;
	var lastIndex = fileName.lastIndexOf(".");
	var fileType = fileName.substring(lastIndex+1).toLowerCase();
	var isZip = false;
	if(fileType=='zip')
		isZip = true;
	else
		isZip = false;

	if(isZip){ //---確認無誤，開始進行上傳---
		var svseealso = "";
		if (document.getElementById("svseealso") && document.getElementById("svseealso").value != "") {
			svseealso = document.getElementById("svseealso").value;
		}
		document.getElementById("filename").style.display = "none";
		document.getElementById("uploadBtn").style.display = "none";
		document.getElementById("showZone").style.display = "none";

		var files = document.getElementById("filename").files;
		var fd = new FormData();
		fd.append("parentDn", document.getElementById("param").value);
		fd.append("filename", files[0]);

	    var xhr = new XMLHttpRequest();
	    xhr.upload.addEventListener("progress", uploadProgress, false);
	    xhr.addEventListener("load", zipUploadComplete);
	    xhr.addEventListener("error", uploadFailed);
	    xhr.addEventListener("abort", uploadCanceled);
	    xhr.open("POST", "efolderZipUpload.do");
	    xhr.send(fd);
	}else{
		alert("本功能僅接受上傳.zip檔案格式。");
	}
}
//===檢視ZIP解壓結果===
function zipUploadComplete(evt) { /*當伺服器回應後，這個事件就會被觸發 */
	document.getElementById("uploadProgressBar").style.width = "100%";
	document.getElementById("uploadProgressBar").innerHTML = "100%";
	eipDialogPopup("efolderZipResult.do?dn=" + encodeURIComponent(document.getElementById("param").value) + "&path=" + encodeURIComponent(evt.target.responseText), "檢視ZIP解壓結果");
}
function efolderZipResultAdd(){
	document.getElementById("btnZipResultAdd").innerHTML = "上傳中...";
	document.getElementById("btnZipResultAdd").disabled = true;
	var thePaths = document.getElementsByName("zipFilePath");
	var theDns = document.getElementsByName("zipFileDn");
	var isFinish = false;
	for(var i=0; i<thePaths.length; i++){
		if(thePaths[i].value != ""){
			//===移轉檔案===
			dojo.xhrPost({ 
				url : "efolderZipResultAdd.do",
				content: {zipFilePath: thePaths[i].value, zipFileDn: theDns[i].value},
				load : function(response, ioArgs){
					if(response=="SUCCESS"){ //===此筆成功，換下一筆===
						thePaths[i].value = "";
						if(document.getElementById("img_" + theDns[i].value)){
							document.getElementById("img_" + theDns[i].value).src = "images/mobile/button_ok.png";
						}
						efolderZipResultAdd();
					}
				}
			});
			break;
		}
		if(i==(thePaths.length-1))
			isFinish = true;
	}
	if(isFinish){
		alert("ZIP檔解壓縮，且上傳完成。");
		dijit.byId("divEfolderContent").refresh();
		hidePopupLayer();
	}
}
function efolderBinding(linkDn, switchKey){
	dojo.xhrPost({ 
		url : "efolderBinding.do",
		content: {linkDn: linkDn, switchKey: switchKey},
		load : function(response, ioArgs){
			if(switchKey == '0')
				dijit.byId("divEfolderContent").refresh();
		}
	});
}
//索取檔案介面
function efolderFileRequestForm(efolderDn){
	eipDialogPopup("efolderFileRequestForm.do?efolderDn="+encodeURIComponent(efolderDn), "索取檔案");
}
//索取檔案送出
function efolderFileRequestSave(){
	var theForm = document.formEfolderFileRequest;
	var theDesc = theForm.requestDesc;
	if(theDesc.value.length == 0){
		alert("請輸入「索取說明」。");
		theDesc.focus();
	}else if(theDesc.value.length > 50){
		alert("「索取說明」請勿超過50個字。");
	}else{
		dojo.xhrPost({
			url: "efolderFileRequestSave.do",
			form: theForm,
			load: function(response, ioArgs) {
				if(response=="SUCCESS"){
					alert("索取需求傳送完成。");
				}else{
					alert("系統發生錯誤，請洽系統管理者。");
				}
				hidePopupLayer();
			}
		});	
	}
}
//==================文件寄信、分享======================
//郵件附檔（EIP版）
function efolderMailAttachForm(efolderDn){
	dijit.byId("divEfolderContent").set("href", "efolderMailAttachForm.do?efolderDn="+encodeURIComponent(efolderDn));
}
//確定寄出
function efolderMailAttachSend(){
	// 檢查是否有對象
	var mail1 = document.getElementsByName("mailTo1");
	var mail2 = document.getElementsByName("mailTo2");
	var mail3 = document.getElementsByName("mailTo3");
	var isOk = false;
	// 檢查收件者
	for(i=0;i<mail1.length;i++){
		//alert(mail1[i].value);
		if(mail1[i].value!=""){
			isOk = true;
			break;
		}
	}
	// 檢查副本
	if(!isOk){
		for(i=0;i<mail2.length;i++){
			//alert(mail2[i].value);
			if(mail2[i].value!=""){
				isOk = true;
				break;
			}
		}
	}
	// 檢查蜜餞副本
	if(!isOk){
		for(i=0;i<mail3.length;i++){
			//alert(mail3[i].value);
			if(mail3[i].value!=""){
				isOk = true;
				break;
			}
		}
	}
	if(!isOk){
		alert("請輸入「收件者」郵件位址。");
	}else{
		var theBtn = document.getElementById("btnEfolderMailAttach");
		theBtn.disabled = true;
		
		var theForm = document.efolderMailAttachForm;
		theForm.efolderMailCont.value = document.getElementById("wysiwygefolderMailCont").contentWindow.document.body.innerHTML;
		dojo.xhrPost({
			url: "efolderMailAttachSend.do",
			form: theForm,
			load: function(response, ioArgs) {
				theBtn.disabled = false;
				if(response=="SUCCESS"){
					alert("寄信成功。");
					document.getElementById("btnEfolderMailAttachCancel").click();
				}else{
					alert("寄信異常，請複製下方訊息，提供系統管理者。");
					document.getElementById("divEfolderMailAttachErr").innerHTML = response;
				}
			}
		});
	}
}
//選擇寄信對象
function efolderMailAttachTo(toType){
	document.getElementById("mailToType").value = toType;
	eipDialogPopup('efolderMailAttachTree.do','選擇對象');
}
//勾選組織樹對象(可多選)
function efolderMailAttachUser(){
	var theDns = orgtreeChkAll3();	//====程式位於box_oregtree.js=======
	//alert(theDns);	//===將多個DN以分號(;)串起來===
	if(theDns){
		var theType = document.getElementById("mailToType").value;
		dojo.xhrPost({ 
			url: "efolderMailAttachUser.do",
			content: {mailToDns: theDns,mailToType: theType},
			load: function(response, ioArgs) {
				document.getElementById("divMailTo"+document.getElementById("mailToType").value).innerHTML += response;
				hidePopupLayer();
			}
		});
	}
}
//刪除寄信對象
function efolderMailAttachUserDel(delType,delDn){
	document.getElementById("mailToType").value = delType;
	var theDns = document.getElementsByName("mailDn"+delType);
	//alert(theDns.length);
	var tmpDns = "";
	var hasDel = false;
	for(i=0;i<theDns.length;i++){
		if(theDns[i].value != delDn){
			tmpDns += theDns[i].value+";";
		}else{
			if(!hasDel){
				// 未刪除
				hasDel = true;
			}else{
				tmpDns += theDns[i].value+";";
			}
		}
	}
	//alert(tmpDns);
	var theType = document.getElementById("mailToType").value;
	dojo.xhrPost({ 
		url: "efolderMailAttachUser.do",
		content: {mailToDns: tmpDns,mailToType: theType},
		load: function(response, ioArgs) {
			document.getElementById("divMailTo"+document.getElementById("mailToType").value).innerHTML = response;
		}
	});
}
//判斷外部信箱
function efolderMailAttachOutChk(theInput,outType){
	var outMail = theInput.value;
	var len = outMail.length;
	if(len > 0){
		var last = outMail.substring(len-1,len);
		if(last==";"){
			outMail = outMail.substring(0,len-1);
			dojo.xhrPost({ 
				url: "efolderMailAttachUser.do",
				content: {mailToDns: outMail,mailToType: outType},
				load: function(response, ioArgs) {
					document.getElementById("divMailTo"+outType).innerHTML += response;
					theInput.value = "";
				}
			});
		}
	}
}
//====選擇被邀請人====
function efolderFileRecipient(dn, subject){
	document.getElementById("efolderDn").value = dn;
	eipDialogPopup("efolderRecipientTree.do", "<span style='font-size:11pt'>" + subject + "</span>");
}
//====新增被邀請人====
function efolderFileSend(orgType, orgName, orgDn, level){
	if(orgType != "PERSON" && orgType != "GROUP"){ //====點選非人=====
		orgtreeNext(orgType , orgDn, level);
	}else{
		var efolderDn = document.getElementById("efolderDn").value;
		dojo.xhrPost({ 
			url : "efolderFileSend.do",
			content: {efolderDn: efolderDn, recipientDn: orgDn},
			handleAs : "json",
			load : function(response, ioArgs){
				if(response.returnMsg != null && response.returnMsg != ""){
					alert(response.returnMsg);
				}
				if(response.success){
					hidePopupLayer();
				}
			}
		});
	}
	
}

function efolderOutsideFileList(filePath){
	dojoAjaxHref("efolderOutsideFileList.do?filePath=" + encodeURIComponent(filePath), "divEfolderContent");
}

function efolderOutsideSortList(sortName, sortMode, filePath){
	if(sortMode == 'desc'){
		sortMode = 'asc';
	}else{
		sortMode = 'desc';
	}
	dijit.byId("divEfolderContent").set("href", "efolderOutsideFileList.do?name=" + sortName + "&mode=" + sortMode + "&filePath="+encodeURIComponent(filePath));
}
//=====點選「新資料夾」或「重新命名」======
function efolderOutsideEdit(efolderDn, parentDn, title){
	if(efolderDn == ""){
		eipDialogPopup("efolderOutsideEdit.do?parentDn=" + encodeURIComponent(parentDn), title);
	}else{
		eipDialogPopup("efolderOutsideEdit.do?efolderDn=" + encodeURIComponent(efolderDn), title);
	}
}
//=====點選「刪除」資料夾=======
function efolderOutsideFolderDel(efolderDn){
	if(confirm("您確定要刪除此資料夾及其下所有檔案？")){
		dojo.xhrPost({ 
			url: "efolderOutsideDrop.do",
			content: {efolderDn: efolderDn},
			load: function(response, ioArgs){
				efolderOutsideFileList('');
			}
		});
	}
}
//=====點選「刪除」資料檔案=======
function efolderOutsideFileDel(efolderDn){
	if(confirm("是否確定刪除此檔案？")){
		dojo.xhrPost({ 
			url: "efolderOutsideDrop.do",
			content: {efolderDn: efolderDn},
			load: function(response, ioArgs){
				efolderOutsideFileList(response);
			}
		});
	}
}
//=====確定「新增」或「重新命名」資料夾=======
function efolderOutsideSave(convert){
	var efolderName = document.getElementById("efolderName");
	if(convert == "FALSE" && theFolderDesc.value == "public_html"){
		alert("「public_html」為個人網頁專屬名稱。\n除了新建立的方式以外，其他資料夾名稱不得更名為「public_html」。");
		theFolderDesc.focus();
	}else if(efolderName.value.trim() == ""){
		alert("請輸入資料夾名稱");
		//alert("<fmt:message key='efolder.inputFolderName'/>");
		efolderName.focus();
	}else{
		var re = /[\\:\/\*\?"<>\|]+/g;
		if(re.test(efolderName.value)){
			alert("名稱不可包含 \\ : / * ? \" < > | 等字元");
			efolderName.focus();
		}else{
			dojo.xhrPost({ 
				url: "efolderOutsideSave.do",
				form: "efolderEditForm",
				load: function(response, ioArgs){
					if(response=="EXISTED"){
						alert("資料夾名稱已存在，請重新命名。");
					}else if(response=="SAME"){
						//===同一資料夾，不動作===
						hidePopupLayer();
					}else if(response=="FAIL"){
						alert("發生錯誤，請重新操作或洽管理者。");
					}else{
						efolderOutsideFileList('');
						hidePopupLayer();
					}
				}
			});
		}
	}
}
//上傳設定
function efolderOutsideShareForm(efolderDn){
	nbgDialogPopup("efolderOutsideShareForm.do?efolderDn="+encodeURIComponent(efolderDn), "上傳設定");
}
//===確定密碼存檔===
function efolderOutsideSharePwdSave(){
	var theForm = document.formEfolderSharePwd;
	var thePwd = theForm.sharePwd.value;
	var efolderDn = document.getElementById("efolderSourceDn").value;
	dojo.xhrPost({ 
		url: "efolderOutsideSharePwdSave.do",
		content: {sharePwd: thePwd, efolderDn: efolderDn},
		load: function(response, ioArgs) {
			if(response=="SUCCESS"){
				dijit.byId("nbgDialog").refresh();
			}
		}
	});
}
//===時間設定===
function efolderOutsideShareDateForm(){
	var efolderDn = document.getElementById("efolderSourceDn").value;
	eipDialogPopup("efolderOutsideShareDateForm.do?efolderDn="+encodeURIComponent(efolderDn), "時間設定");
}
//===確定期限存檔===
function efolderOutsideShareDateSave(efolderDn){
	var theForm = document.formEfolderShareDate;
	var endDate = theForm.endDate.value + " " + theForm.endTime.value;
	//var delDate = theForm.delDate.value + " " + theForm.delTime.value;
	var delDate = theForm.delDate.value 
	var status = theForm.status.value;
	
	var efolderDn = document.getElementById("efolderSourceDn").value;
	dojo.xhrPost({
		url: "efolderOutsideShareDateSave.do",
		content: {endDate: endDate, delDate: delDate, status: status, efolderDn: efolderDn},
		load: function(response, ioArgs) {
			if(response=="SUCCESS"){
				dijit.byId("nbgDialog").refresh();
				hidePopupLayer();
			} else {
				alert(response);
			}			
		}
	});
}
//===容量限制===
function efolderOutsideShareQuotaForm(){
	var efolderDn = document.getElementById("efolderSourceDn").value;
	eipDialogPopup("efolderOutsideShareQuotaForm.do?efolderDn="+encodeURIComponent(efolderDn), "容量限制");
}
//===容量限制存檔===
function efolderOutsideShareQuotaSave(efolderDn){
	var theForm = document.formEfolderShareQuota;
	var singleQuota = theForm.singleQuota.value;
	var totalQuota = theForm.totalQuota.value 
	
	var efolderDn = document.getElementById("efolderSourceDn").value;
	dojo.xhrPost({
		url: "efolderOutsideShareQuotaSave.do",
		content: {singleQuota: singleQuota, totalQuota: totalQuota, efolderDn: efolderDn},
		load: function(response, ioArgs) {
			if(response=="SUCCESS"){
				dijit.byId("nbgDialog").refresh();
				hidePopupLayer();
			} else {
				alert("儲存失敗，超出上傳區可使用總容量" + response + "MB");
				theForm.totalQuota.value = totalQuota - response;
			}			
		}
	});
}
//新增外部人員介面
function efolderOutsideMailForm(){
	eipDialogPopup("efolderOutsideMailForm.do","新增分享外部人員信箱");
}
//確定送出：外部分享對象
function efolderOutsideMailAdd(){
	efolderShare2MailChk2();
	var efolderDn = document.getElementById("efolderSourceDn").value;
	var theForm = document.formEfolderShareMail;
	var theMail = theForm.efolderShareMail;
	console.log(theMail);
	if (theMail == undefined) {
		alert("請先輸入「電子郵件位址」。");
		theForm.shareMail.focus();
	} else {
		var re = /^[^\s]+@[^\s]+\.[^\s]+$/;
		for(var i = 0; i < theMail.length; i ++){
			if(!re.test(theMail[i].value)){
				alert("「"+theMail[i].value+"」信箱格式錯誤，請刪除。");
				return 0;
			}
		}
		document.getElementById("efolderShare2MailFormOK").disabled = true;
		//document.getElementById("efolderShare2MailFormCancel").disabled = true;
		document.getElementById("efolderShare2MailFormOK").value = "新增中....";
		dojo.xhrPost({ 
			url: "efolderOutsideMailAdd.do",
			form: theForm,
			content: {efolderDn: efolderDn},
			load: function(response, ioArgs) {
				if(response=="SUCCESS"){
					dijit.byId("nbgDialog").refresh();
				} else if(response=="PASSWORD"){
					alert("請先設定密碼");
				}
				 else if(response=="QUOTA"){
						alert("請先設定容量限制");
					}
				
				document.getElementById("efolderShare2MailFormOK").disabled = false;
				//document.getElementById("efolderShare2MailFormCancel").disabled = false;
				document.getElementById("efolderShare2MailFormOK").value = "確定";
				hidePopupLayer();
			}
		});
	}
}
function efolderOutsideFileDownload(filename, realname, filepath){
	var theForm = document.downloadForm;
	var tmpname = filename.toLowerCase();
	if(tmpname.lastIndexOf(".exe") == (filename.length-4)
		|| tmpname.lastIndexOf(".msi") == (filename.length-4)
		|| tmpname.lastIndexOf(".bat") == (filename.length-4)
		|| tmpname.lastIndexOf(".com") == (filename.length-4))
		theForm.target = "_self";
	else
		theForm.target = "_blank";
	theForm.realname.value = realname;
	theForm.downloadName.value = filename;
	theForm.downloadPath.value = filepath;
	theForm.action = "fileDownloadTwo/" + filename;
	theForm.submit();
}
function efolderOutsideShareDetailForm(){
	var efolderDn = document.getElementById("efolderSourceDn").value;
	eipDialogPopup("efolderOutsideShareDetailForm.do?efolderDn="+encodeURIComponent(efolderDn), "設定");
}
function efolderOutsideShareDetailUpdate(){
	var pass = true;
    var efolderDn = document.getElementById("efolderSourceDn").value;
    // 時間設定
    var endDateTime = document.getElementById("endDate").value + " " + document.getElementById("endTime").value;
    var delDate = document.getElementById("delDate").value;
    var status = document.getElementsByName("status");
    var statusValue = "";
    for(var i = 0; i < 2; i++){
        if(status[i].checked){
            statusValue = status[i].value;
        }
    }
    // 容量
    var singleQuota = document.getElementById("singleQuota").value;
    var totalQuota = document.getElementById("totalQuota").value;
    
    if(parseInt(singleQuota) > parseInt(totalQuota)){
        alert("單次上傳容量請小於總容量");
        pass = false;
    }
    // 密碼
    var pw = document.getElementById("efolderShareNp").value;
    // mail
    var shareMail = "";
    var efolderShareMail = document.getElementsByName("efolderShareMail");
    for(var i = 0; i < efolderShareMail.length; i++){
        shareMail += efolderShareMail[i].value + ";";
    }
    shareMail += document.getElementById("shareMail").value;

    if(shareMail.length != 0) {
        var re = /^[^\s]+@[^\s]+\.[^\s]+$/;
        var mailArr = shareMail.split(";");
        for(var i = 0; i < mailArr.length ; i++){
            if(!re.test(mailArr[i])){
                alert("郵件格式錯誤");
                pass = false;
                break;
            }
        }
    }

    if(pass){
        document.getElementById("efolderShare2MailFormOK").disabled = true;
        document.getElementById("efolderShare2MailFormOK").value = "新增中....";
        dojo.xhrPost({
            url: "efolderOutsideShareDetailUpdate.do",
            content: {
                endDate : endDateTime,
                delDate : delDate,
                status : statusValue,
                efolderDn : efolderDn,
                singleQuota : singleQuota,
                totalQuota : totalQuota,
                shareMail : shareMail,
                pw : pw
            },
            load: function(response, ioArgs) {
                if(response=="SUCCESS"){
                    dijit.byId("nbgDialog").refresh();
                    document.getElementById("efolderShare2MailFormOK").disabled = false;
                    document.getElementById("efolderShare2MailFormOK").value = "確定";
                    hidePopupLayer();
                } else {
                    alert(response);
                    document.getElementById("efolderShare2MailFormOK").disabled = false;
                }
            }
        });
    }
}
//====顯示右方檔案列表(左選單同步更新)=======
function efolderList(efolder_dn, searchKey){
	document.getElementById('efolderDn').value = efolder_dn;
	var ou = efolder_dn.substring(3, efolder_dn.indexOf(","));
	if(document.getElementById("efolder-next-" + ou)){
		if(document.getElementById("efolder-" + ou).innerHTML == ""){
			document.getElementById("efolder-next-" + ou).click();
		}else{
			dijit.byId("efolder-" + ou).refresh();
		}
	}else{
		if(document.getElementById("efolder-next-move" + ou)){
			if(document.getElementById("efolder-move" + ou).innerHTML == ""){
				document.getElementById("efolder-next-move" + ou).click();
			}else{
				dijit.byId("efolder-move" + ou).refresh();
			}
		}
	}
	var url = "efolderList.do?efolderDn="+encodeURIComponent(efolder_dn);
	if(searchKey != undefined && searchKey != "")
		url += "&sk="+searchKey;
	dojoAjaxHref(url, "divEfolderContent");
}
function changeOrganize(dom) {
    if(dom.checked){
		document.getElementById("blockArea").classList.add("d-none");
    }else{
		document.getElementById("blockArea").classList.remove("d-none");
    }
}