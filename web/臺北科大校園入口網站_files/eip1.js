function mailRealCheck(){
	var mail = document.getElementById("myMail").value.toLowerCase();
	if(mail.replace(/[\s　]+/g, "") == ""){
		alert("「信箱」帳號不可為空");
	}else{
		var re = /^[a-zA-Z]+(([0-9a-zA-Z])|(_[0-9a-zA-Z])|(-[0-9a-zA-Z])|(\.[0-9a-zA-Z]))+$/;
		mail = mail.replace(/(^[\s　]+|[\s　]+$)/g, "");
		if(re.test(mail) && mail.length > 2){
			document.getElementById("btnRealCheck").value = "帳號檢查中";
			document.getElementById("btnRealCheck").disabled = true;
			dojo.xhrPost({ 
				url: "mailRealCheck.do",
				content: {mail: mail},
				load: function(response, ioArgs) {
					alert(response);
					document.getElementById("btnRealCheck").value = "檢查信箱帳號是否可用";
					document.getElementById("btnRealCheck").disabled = false;
				}
			});
		}else{
			if(mail.length < 3){
				alert("「信箱」帳號長度不足3碼");
			}else{
				re = /[\s　]+/g;
				if(re.test(mail)){
					alert("「信箱」帳號不可包含空白字元");
				}else{
					alert("「信箱」帳號格式錯誤");
				}
			}
		}
	}
}
function securityCheck(){
	var re = /^[a-zA-Z]+(([0-9a-zA-Z])|(_[0-9a-zA-Z])|(-[0-9a-zA-Z])|(\.[0-9a-zA-Z]))+$/;
	var mail = document.getElementById("myMail") ? document.getElementById("myMail").value : "";
	mail = mail.replace(/(^[\s　]+|[\s　]+$)/g, "");
	if(mail == "" || (re.test(mail) && mail.length > 2)){
		if(mail == ""){
			if(document.getElementById("myMailFull"))
				mail = document.getElementById("myMailFull").value
		}else{
			mail = document.getElementById("myMail").value + "@ntut.edu.tw";
		}
		var pass = true;
		
		if(pass){
			dojo.xhrPost({ 
				url: "mySecuritySave.do",
				form: "securityForm",
				load: function(response, ioArgs) {
					var param = response.split(":");
					alert(param[1]);
					if(param[0] == "0"){
	
					}else{
						dialogHide();
					}
				}
			});
		}
	}else{
		if(mail.length < 3){
			alert("「信箱」帳號長度不足3碼");
		}else{
			re = /[\s　]+/g;
			if(re.test(mail)){
				alert("「信箱」帳號不可包含空白字元。");
			}else{
				alert("「信箱」帳號格式錯誤。");
			}
		}
	}
}
function mgrApplyPopup(){
	eipDialogPopup("mgrMailEdit.do?view=0", "校內信箱申請");
}
function mgrModifyPopup(){
	eipDialogPopup("mgrMailEdit.do?view=1", "校內信箱變更");
}
function mgrNextStepCheck(mode){
	var uid = document.getElementById("userId").value;
	if(uid.replace(/[\s　]+/g, "") == ""){
		alert("請輸入帳號");
	}else{
		document.getElementById("btnNextStep").value = "請稍後";
		document.getElementById("btnNextStep").disabled = true;
		dojo.xhrPost({ 
			url: "realTimeCheck.do",
			form: "mgrApplyForm",
			handleAs : "json",
			load: function(response, ioArgs) {
				if(response == null){
					alert("權限不足或帳號不存在");
					document.getElementById("btnNextStep").value = "下一步";
					document.getElementById("btnNextStep").disabled = false;
				}else{
					document.getElementById("userDn").value = response.userDn;
					document.getElementById("userName").value = response.userName == undefined ? "" : response.userName;
					document.getElementById("userMail").value = response.direkMailPrefix == undefined ? "" : response.direkMailPrefix;
					document.getElementById("userMail2").value = response.svmail2 == undefined ? "" : response.svmail2;
					document.getElementById("userNameTd").innerHTML = document.getElementById("userName").value;
					document.getElementById("userMail2Td").innerHTML = document.getElementById("userMail2").value;
					if(mode == 0){
						if(response.direkMailPrefix == null){
							document.getElementById("userId").disabled = true;
							document.getElementById("btnRealCheck").style.display = "";
							document.getElementById("userMail").disabled = false;
							document.getElementById("userMailTr").style.display = "";
							document.getElementById("userMail2Tr").style.display = "";
							document.getElementById("btnNextStep").style.display = "none";
							document.getElementById("btnSubmit").style.display = "";
						}else{
							alert("此帳號已申請過電子郵件");
							document.getElementById("btnRealCheck").style.display = "none";
							document.getElementById("userMail").disabled = true;
							document.getElementById("userMailTr").style.display = "";
							document.getElementById("userMail2Tr").style.display = "none";
							document.getElementById("btnNextStep").value = "下一步";
							document.getElementById("btnNextStep").disabled = false;
						}
					}else{
						document.getElementById("userId").disabled = true;
						document.getElementById("userMailBlock").style.display = "";
						document.getElementById("btnNextStep").style.display = "none";
						document.getElementById("btnSubmit").style.display = "";
						document.getElementById("userMail").select();
						document.getElementById("userMail").focus();
					}
				}
			}
		});
	}
}
function mgrApplyMailCheck(){
	var id = document.getElementById("userId").value;
	var name = document.getElementById("userName").value;
	var mail = document.getElementById("userMail").value.toLowerCase();
	if(mail.replace(/[\s　]+/g, "") == ""){
		alert("「信箱」帳號不可為空");
	}else{
		var re = /^[a-zA-Z]+(([0-9a-zA-Z])|(_[0-9a-zA-Z])|(-[0-9a-zA-Z])|(\.[0-9a-zA-Z]))+$/;
		mail = mail.replace(/(^[\s　]+|[\s　]+$)/g, "");
		if(re.test(mail) && mail.length > 2){
			document.getElementById("btnRealCheck").value = "帳號檢查中";
			document.getElementById("btnRealCheck").disabled = true;
			dojo.xhrPost({ 
				url: "mailRealCheck.do",
				content: {id: id, name: name, mail: mail},
				load: function(response, ioArgs) {
					alert(response);
					document.getElementById("btnRealCheck").value = "檢查信箱帳號是否可用";
					document.getElementById("btnRealCheck").disabled = false;
				}
			});
		}else{
			if(mail.length < 3){
				alert("「信箱」帳號長度不足3碼");
			}else{
				re = /[\s　]+/g;
				if(re.test(mail)){
					alert("「信箱」帳號不可包含空白字元。");
				}else{
					alert("「信箱」帳號格式錯誤。");
				}
			}
		}
	}
}
function mgrApplyCheck(mode){
	var re = /^[a-zA-Z]+(([0-9a-zA-Z])|(_[0-9a-zA-Z])|(-[0-9a-zA-Z])|(\.[0-9a-zA-Z]))+$/;
	var mail = document.getElementById("userMail") ? document.getElementById("userMail").value : "";
	mail = mail.replace(/(^[\s　]+|[\s　]+$)/g, "");
	if(mail == "" || (re.test(mail) && mail.length > 2)){
		var mail2 = document.getElementById("userMail2").value;
		var pass = true;
		if(mail2.replace(/[\s　]+/g, "") != ""){
			re = /^[^\s]+@[^\s]+\.[^\s]+$/;
			if(!re.test(mail2)){
				pass = false;
				alert("備用信箱格式錯誤。");
			}
		}
		if(pass){
			if(mode == 0){
				dojo.xhrPost({ 
					url: "mgrApplySave.do",
					form: "mgrApplyForm",
					load: function(response, ioArgs) {
						var param = response.split(":");
						alert(param[1]);
						if(param[0] == "0"){
		
						}else{
							eipDialogClose();
						}
					}
				});
			}else{
				if(mail.replace(/[\s　]+/g, "") == ""){
					alert("「信箱」帳號不可為空");
				}else{
					dojo.xhrPost({ 
						url: "mgrApplyCheck.do",
						form: "mgrApplyForm",
						load: function(response, ioArgs) {
							if(response != null && response != ""){
								var param = response.split("|");
								if(param.length > 1){
									if(confirm("此Mail帳號與[" + param[0] + " " + param[2] + " " + mail + "]\n的使用者重複，確定要修改？")){
										dojo.xhrPost({ 
											url: "mgrApplySave.do",
											form: "mgrApplyForm",
											load: function(response, ioArgs) {
												var param = response.split(":");
												alert(param[1]);
												if(param[0] == "0"){

												}else{
													eipDialogClose();
												}
											}
										});
									}
								}else{
									param = response.split(":");
									alert(param[1]);
									if(param[0] == "0"){

									}else{
										eipDialogClose();
									}
								}
							}
						}
					});
				}
			}
		}
	}else{
		if(mail.length < 3){
			alert("「信箱」帳號長度不足3碼");
		}else{
			re = /[\s　]+/g;
			if(re.test(mail)){
				alert("「信箱」帳號不可包含空白字元。");
			}else{
				alert("「信箱」帳號格式錯誤。");
			}
		}
	}
}
function mySecurityPopup(){
	dialogShow("mySecurityForm.do?re=","校內信箱申請");
}
//===個人郵件主旨===
function ntutMail(){
	dojoAjaxHref("ntutMail.do");
}
//==檢查「新密碼」與「確認密碼」==
function chkPassword(){
	var bPass = true;
	var theUserPassword = document.getElementById("userPassword");
	var theConfirmPassword = document.getElementById("confirmPassword");
	var theLocale = "zh_TW";
	//alert(document.getElementById("localeId"));
	if(document.getElementById("localeId")){
		theLocale = document.getElementById("localeId").value;
	}
	
	if(theUserPassword.value == ""){
		if(theLocale=="zh_TW")
			alert("請務必輸入「新密碼」。");
		else if(theLocale=="zh")
			alert("请务必输入「新密码」。");
		else if(theLocale=="en")
			alert("Please enter the New Password.");
		theUserPassword.focus();
		bPass = false;
	}else if(theUserPassword.value.indexOf(" ")>=0){
		if(theLocale=="zh_TW")
			alert("密碼不得有空白鍵，請重新輸入。");
		else if(theLocale=="zh")
			alert("密码不得有空格键，请重新输入。");
		else if(theLocale=="en")
			alert("Password can not contain space.");
		bPass = false;
	}else if(theUserPassword.value != theConfirmPassword.value){
		if(theLocale=="zh_TW")
			alert("「新密碼」與「確認密碼」不一致，請重新輸入。");
		else if(theLocale=="zh")
			alert("「新密码」与「确认密码」不一致，请重新输入。");
		else if(theLocale=="en")
			alert("Confirm New Password is incorrect.");
		theUserPassword.value = "";
		theConfirmPassword.value = "";
		theUserPassword.focus();
		bPass = false;
	}
	return bPass;
}
//===修改密碼：改走https===
/*
function passwordMdy(){
	//==顯示修改中==
	if(chkPassword()){
		var theForm = document.pwdMdyForm;
		theForm.target = "iframePasswordMdy";
		theForm.action = "https://nportal.ntut.edu.tw/passwordMdy.do";
		theForm.submit();
	}
}
*/
//檢查手機是否在180天內驗證
function checkMobileValidDate(){
	dojo.xhrPost({
		url : "checkMobileValidDate.do",
		load : function(response, ioArgs) {
			
			if(response=="False"){
				alert(response);
			}else{
				alert(response);
				location.href='myPortal.do?thetime='+new Date().getTime();
			}
		}
	});
}
//強制驗證管理系統
function phoneCheckSys(){
	dojoAjaxHref("phoneCheckSys.do");
}
//強制驗證使用者新增
function mobileVerificationAdd(){
	var theDns = orgtreeChkAll3(); //====程式位於box_oregtree.js=======
	
	if (theDns) {
		dojo.xhrPost({
			url : "mobileVerificationAdd.do",
			content : {
				masterDns : theDns
			},
			handleAs: "json",
			load : function(response, ioArgs) {
				if(response.success){
					eipDialogClose();
					dojoAjaxHref("phoneCheckSys.do");
				}else{
					alert(response.message)
				}	
			}
		});
	}
	
}
function includeMvlDeleteHtml(id, divObj, name) {
	var html = "<img src=\"images/delete.gif\" onclick=\"mobileVerificationDel('" + id + "','"+name+"')\"/>";
	return html;
}
//強制驗證使用者刪除
function mobileVerificationDel(id,name){
	if(confirm("確定移除『"+name+"』?")){
		dojo.xhrPost({
			url : "mobileVerificationDel.do",
			content : {
				id:id,
				name:name
			},
			load : function(response, ioArgs) {
				alert(response);
				dojoAjaxHref("phoneCheckSys.do");
			}
		});
	}
}
function forgotPwMgrIndex(){
	dojoAjaxHref("forgotPwMgrIndex.do");
}
function forgotPwMgrSearchForm(){
	dojoAjaxHref("forgotPwMgrSearchForm.do", "forgotPwMgrInitTop");
}
function forgotPwMgrSearchList(){
	dojoAjaxHref("forgotPwMgrSearchList.do?"+dojo.formToQuery("forgotPwMgrSearchForm"), "forgotPwMgrInitBottom");
}
function forgotPwMgrCase(id){
	var param = "";
	if(id)
		param += "&id="+id;
	if(param!=="")
		param = param.substring(1);
	dialogShow("forgotPwMgrCase.do?"+param, "申請明細");
}
function forgotPwMgrAuditSave(mode){
	var theForm = document.getElementById("forgotPwAuditForm");
	dojo.xhrPost({
		url: "forgotPwMgrAuditSave.do",
		form: theForm,
		content: {mode:mode},
		handleAs : "json",
		load: function(response, ioArgs) {
			if(response.success){
				forgotPwMgrSearchList();
				exeDialogClose();
			}else{
				alert(response.returnMsg);
			}

		}
	});
}
function forgotPwMgrFileDel(id,fileName){
		if(confirm('確定要刪除'+fileName+'?')){
			dojo.xhrPost({
			url: "forgotPwMgrFileDel.do",
			content: {id:id},
			handleAs : "json",
			load: function(response, ioArgs) {
				if(response.success){
					document.getElementById("fileDiv"+id).style.display = "none";
				}
				alert(response.returnMsg);
			}
			});
		}

}
function forgotPwMgrAllFileDel(){
	var theForm = document.getElementById("searchListForm");
	if(confirm('確定要刪除列表中所有檔案?')){
		dojo.xhrPost({
		url: "forgotPwMgrAllFileDel.do",
		form: theForm,
		handleAs : "json",
		load: function(response, ioArgs) {
			alert(response.returnMsg);
		}
		});
	}
		

}
function profileModify2(){
	var pass = true;
	var re = /^[^\s]+@[^\s]+\.[^\s]+$/;
	var re2 = /^[^\s]+@ntut.edu.tw+$/;
	if(document.getElementById("mail") && document.getElementById("mail").type == "text"){
		var mail1 = document.getElementById("mail").value;
		if(mail1.replace(/[\s　]+/g, "") != "" && re.test(mail1)){
			
		}else if(re2.test(mail1.toLowerCase())){
			pass = false;
			alert("「備用信箱」請勿填寫「校內信箱」");
		}else{
			pass = false;
			alert("電子郵件格式不正確或空白。");
		}
	}
	
	if(document.getElementById("svmail2") && document.getElementById("svmail2").type == "text"){
		var mail1 = document.getElementById("svmail2").value;
		if(mail1.replace(/[\s　]+/g, "") != "" && re.test(mail1)){
			
		}else{
			pass = false;
			alert("備用信箱格式不正確或空白。");
		}
	}
	if(document.getElementById("ext") && document.getElementById("ext").type == "text"){
		var ext = document.getElementById("ext").value;
		if (isNaN(ext) || ext.trim() === "") {
		pass = false;
        alert("校內分機格式不正確，請輸入數字");
        
    }
	}
	
	if(pass){
		dojo.xhrPost({ 
			url: "profileModify.do",
			form: "profileForm",
			load: function(response, ioArgs) {
				// 重新顯示個人資料
				profileMain();
				//alert(response);
				if(confirm(response+"\n是否前往首頁？")){
					top.location.href = "myPortal.do";
				}
			}
		});
	}
}
//北科大客製LOG查詢，阻擋2021以前的
function logList(pageNo){
	document.getElementById("searchLogBtn").disabled = true;
	document.getElementById("divLogContent").innerHTML = "資料搜尋中，請稍候...";
	var theSearchFieldValue = "";
	var theSearchKeyValue = "";
	if(document.getElementById("logSearchField") != null){
		theSearchFieldValue = document.getElementById("logSearchField").value;
		theSearchKeyValue = document.getElementById("logSearchKey").value;
	}
	var sDate = document.getElementById("logDateStart").value;
	var eDate = document.getElementById("logDateEnd").value;
	var theLogType = document.getElementById("logType");
	var pass = false;
	console.log(sDate.substr(0,4));
	if(sDate.substr(0,4)>=2021&&eDate.substr(0,4)>=2021){
		pass=true;
	}else{
		pass = false;
		alert('僅可查詢2021年以後的LOG');
		document.getElementById("searchLogBtn").disabled = false;
		document.getElementById("divLogContent").innerHTML = "";
	}
	var url = "";
	if(theLogType.value == "im")
		url = "logIm.do";
	//else if(theLogType.value == "61")
		//url = "logKokomeList.do";
	else
		url = "logList.do";
	if(pass){
		dojo.xhrPost({ 
			url: url,
			content: {sDate: sDate, eDate: eDate, logType: theLogType.value, pageNo: pageNo, searchField: theSearchFieldValue, searchKey: theSearchKeyValue},
			load: function(response, ioArgs){
				document.getElementById("searchLogBtn").disabled = false;
				document.getElementById("divLogContent").innerHTML = response;
			}
		});
	}
}
// WebService允許IP設定2
function wsAllowIpIndex(){
	dojoAjaxHref("wsAllowIpIndex.do");	
}