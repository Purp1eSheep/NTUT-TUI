


//=====點選上方功能列「個人資料」==========
function profileMain(){
	dojoAjaxHref("profileMain.do");
}
//=====點選「個人資料」存檔==========
function profileModify(){
	var pass = true;
	var re = /^[^\s]+@[^\s]+\.[^\s]+$/;
	if(document.getElementById("mail") && document.getElementById("mail").type == "text"){
		var email = document.getElementById("mail").value;
		if(email.replace(/[\s　]+/g, "") != "" && re.test(email)){
			
		}else{
			pass = false;
			alert("電子郵件格式不正確或空白。");
		}
	}else if(document.getElementById("svmail2") && document.getElementById("svmail2").type == "text"){
		var email = document.getElementById("svmail2").value;
		if(email.replace(/[\s　]+/g, "") != "" && re.test(email)){
			
		}else{
			pass = false;
			alert("備用信箱格式不正確或空白。");
		}
	}
	if(pass){
		if(document.getElementById("btnProfileSave")){
			document.getElementById("btnProfileSave").disabled = true;
			document.getElementById("btnProfileSave").className = "profileButtonDisable";
		}
		dojo.xhrPost({ 
			url: "profileModify.do",
			form: "profileForm",
			load: function(response, ioArgs) {
				if(confirm(response+"\n是否前往首頁？")){
					top.location.href = "myPortal.do";
				}else{
					// 重新顯示個人資料
					profileMain();
				}
			}
		});
	}
}
function boundRemove(boundId, boundToken){
	if(confirm("確定要解除綁定？")){
		dojo.xhrPost({ 
			url: "boundRemove.do",
			content: {boundId: boundId, boundToken: boundToken},
			load: function(response, ioArgs) {
				profileMain();
			}
		});
	}
}
//====顯示上傳照片介面===========
function photoUploadForm(quota,photo){
	var bPass = true;
	if(photo != ""){
		var profileUploadPhotoMgs = (document.getElementById("profileUploadPhotoMgs") == null) ? /*您新上傳的照片將會覆蓋目前的照片，是否繼續？*/"您新上傳的照片將會覆蓋目前的照片，是否繼續？" : document.getElementById("profileUploadPhotoMgs").value;
		if(confirm(profileUploadPhotoMgs))
			bPass = true;
		else
			bPass = false;
	}
	if(bPass){
		var profileImgAcceptedMgs = (document.getElementById("profileImgAcceptedMgs") == null) ? /*僅接受JPG、GIF、PNG、BMP檔案格式*/"僅接受JPG、GIF、PNG、BMP檔案格式" : document.getElementById("profileImgAcceptedMgs").value;
		var profileUploadPersonalPhotoMgs = (document.getElementById("profileUploadPersonalPhotoMgs") == null) ? /*上傳個人照片*/"上傳個人照片" : document.getElementById("profileUploadPersonalPhotoMgs").value.escape();
		
		var shtml = "<p>"+profileImgAcceptedMgs+"</p>";
		eipDialogPopup("fileUploadForm.do?uploadQuota="+quota+"&shtml="+encodeURIComponent(shtml)+"&jscript=photoUpload('"+quota+"','"+photo+"')", profileUploadPersonalPhotoMgs);
	}
}
//====確定上傳=========
function photoUpload(quota,photo){
	var eipSelectFileUploadMgs = (document.getElementById("eipSelectFileUploadMgs") == null) ? /*請選擇檔案上傳。*/"請選擇檔案上傳。" : document.getElementById("eipSelectFileUploadMgs").value;

	var fileName = document.getElementById("filename");
	if(fileName.value == ""){
		alert(eipSelectFileUploadMgs);
	}else{
		var lastIndex = fileName.value.lastIndexOf(".");
		var fileType = fileName.value.substring(lastIndex+1).toLowerCase();
		if(fileType=='jpg'||fileType=='jpeg'||fileType=='gif'||fileType=='png'||fileType=='bmp'){
			document.getElementById("uploadBar").style.display = "";
			document.getElementById("uploadBtn").value = "上傳中...";
			document.getElementById("uploadBtn").disabled = true;
			dojo.io.iframe.send({
				form: "uploadForm",
				url: "photoUpload.do?uploadQuota="+quota+"&ldapPhoto="+photo,
				handleAs: "html", //response type from the server
				handle: function(response, ioArgs){

				}
			});
		}else{
			document.getElementById("showZone").innerHTML = "<b style='color:red'><!--僅接受JPG、GIF、PNG、BMP檔案格式-->'僅接受JPG、GIF、PNG、BMP檔案格式'</b>";
		}
	}
}
//====照片移除=========
function photoDelete(ldap_photo){
	var profileDelPhotoMgs = (document.getElementById("profileDelPhotoMgs") == null) ? /*確定要移除您的個人照片？*/"確定要移除您的個人照片？" : document.getElementById("profileDelPhotoMgs").value;

	if(confirm(profileDelPhotoMgs)){
		dojo.xhrPost({ 
			url: "photoDelete.do",
			content: {ldapPhoto: ldap_photo},
			load: function(response, ioArgs) {
				if(document.getElementById("spanLdapPhoto"))
					document.getElementById("spanLdapPhoto").innerHTML = ""; //=====重新顯示上方照片====
				if(document.getElementById("divEportFolioContent")){
					parent.eportfolioPersonal();
				}else{
					//=====重新顯示個人資料======
					profileMain();
				}
			}
		});
	}
}
//=====修改版面==========
function myEipIdMdy(){
	var theEipId = document.getElementsByName("myEipId");
	var theEipIdValue = "";
	for(i=0;i<theEipId.length;i++){
		if(theEipId[i].checked){
			theEipIdValue = theEipId[i].value;
		}
	}
	dojo.xhrPost({ 
		url: "myEipId.do",
		content: {myEipId: theEipIdValue},
		load: function(response, ioArgs) {
			top.location.href = "myPortal.do";
		}
	});
}
//=====修改版面==========
function myFontSave(){
	dojo.xhrPost({ 
		url: "myFontSave.do",
		form: "myFontForm",
		load: function(response, ioArgs) {
			top.location.href = "myPortal.do";
		}
	});
}
//=====修改語系==========
function localeModify(localeId){
	var theLocaleIdValue = localeId;
	if(localeId == ""){
		var theLocaleId = document.getElementsByName("localeId");
		for(i=0;i<theLocaleId.length;i++){
			if(theLocaleId[i].checked){
				theLocaleIdValue = theLocaleId[i].value;
			}
		}
	}
	dojo.xhrPost({ 
		url: "localeModify.do",
		content: {localeId: theLocaleIdValue},
		load: function(response, ioArgs) {
			location.href = "localeReload.do?locale="+response;
		}
	});
}
function securityInfoSave(){
	document.getElementById("divSecurityInfoBtn").style.display = "none";
	document.getElementById("divSecurityInfoMsg").style.display = "";
	dojo.xhrPost({ 
		url: "securityInfoSave.do",
		form: "securityInfoEditForm",
		load: function(response, ioArgs) {
			eipDialogClose();
			if(response == "01"){
				dijit.byId('divSecurityInfo').refresh();
			}else if(response == "03"){
				dijit.byId('nbgDialog').refresh();
			}
		}
	});
}
function securityUserVerify(title){
	dojo.xhrPost({ 
		url: "securityUserVerify.do",
		form: "securityUserVerifyForm",
		load: function(response, ioArgs) {
			if(response.startsWith("location.") || response.startsWith("dijit.")){
				eval(response);
			}else{
				dijit.byId('eipDialog').refreshOnShow = true;
				dijit.byId('eipDialog').titleNode.innerHTML = title;
				dijit.byId('eipDialog').set("content", response);
				dijit.byId('eipDialog').show();
			}
			var securityUserDialog = dijit.byId("securityUserDialog");
			if (securityUserDialog) {
				securityUserDialog.hide();
			}
		}
	});
}
//修改密碼(明志多語系)
function mcutadPasswordMdy(){
	//==顯示修改中==
	if(chkPassword()){
		var theButton = document.getElementById("pwdMdyButton");
		if(theButton){
			// theButton.value = "修改中...";
			theButton.value = "修改中...";
			theButton.disabled = true;
		}else if(document.getElementById("dialogModal").style.display == "block"){
			document.getElementById("divBtn").style.display = "none";
			document.getElementById("divMsg").style.display = "";
		}
		dojo.xhrPost({ 
			url: "passwordMdy.do",
			form: "pwdMdyForm",
			load: function(response, ioArgs) {
				if(theButton){
					// theButton.value = "修改密碼";
					theButton.value = "修改密碼";
					theButton.disabled = false;
				}else if(document.getElementById("dialogModal").style.display == "block"){
					document.getElementById("divBtn").style.display = "";
					document.getElementById("divMsg").style.display = "none";
				}
				console.log("response=", response);
				var arrParam = response.split("/");
				alert(arrParam[1]);
				// 北科新版：多停2秒再執行
				var eipId = document.getElementById("eipId")?.value;
				if (eipId === "ntutad") {
					setTimeout(function () {
						eval(arrParam[2]);
					}, 2000);
				} else {
					eval(arrParam[2]);
				}
				if(document.getElementById("userPassword"))
					document.getElementById("userPassword").focus();
			}
		});
	}
}
//====填寫問卷(明志多語系)========
function mcutadQuestionaryInputForm(ques_dn, type,print='') {
	if(type == "3"){
		if(location.href.indexOf('cloudPortal.do') !== -1){
			dialogShow("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type, "回覆會議通知");
		}else{
			eipDialogPopup("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type, "回覆會議通知");
		}
	}else{
		try{
			if(dijit.byId("eipDialog").open)
				eipDialogClose();
			if(dijit.byId("nbgDialog").open)
				nbgDialogClose();
		}catch(e){
			console.log(e);
		}
		var positionX = (document.body.offsetWidth - 680) / 2;
		if(location.href.indexOf('cloudPortal.do') !== -1){
			if(print !== ''){
				window.open("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type+"&print="+print)
			}else{
				dojoAjaxHref("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type);
			}
		}else{
			popupForm("questionaryInputForm.do?questionaryDn=" + ques_dn + "&type=" + type, "填寫回覆調查", 680, positionX, 50, 1);
		}
	}
}