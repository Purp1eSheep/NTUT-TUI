//==使用者第一次修改密碼==
function passwordFirstMdy(){
	if(chkPassword()){
		var theButton = document.getElementById("pwdMdyButton");
		if(theButton){
			theButton.value = "修改中...";
			theButton.disabled = true;
		}
		dojo.xhrPost({ 
			url: "passwordFirstMdy.do",
			form: "pwdForceMdyForm",
			load: function(response, ioArgs) {
				if(theButton){
					theButton.value = "修改密碼";
					theButton.disabled = false;
				}
				var arrParam = response.split("/");
				if (/\[native code\]/.test(window.alert.toString())) {
					//原生alert
					alert(arrParam[1]);
					eval(arrParam[2]);
				} else{
					//自定義alert，需要給callback
					alert(arrParam[1], function(){
						eval(arrParam[2]);
					});
				}
				if(document.getElementById("userPassword"))
					document.getElementById("userPassword").focus();
			}
		});
	}
}
//==使用者於「個人資料」修改密碼==
function passwordMdy(){
	//==顯示修改中==
	if(chkPassword()){
		var theButton = document.getElementById("pwdMdyButton");
		if(theButton){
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
					theButton.value = "修改密碼";
					theButton.disabled = false;
				}else if(document.getElementById("dialogModal").style.display == "block"){
					document.getElementById("divBtn").style.display = "";
					document.getElementById("divMsg").style.display = "none";
				}
				console.log("response=", response);
				var arrParam = response.split("/");
				if (/\[native code\]/.test(window.alert.toString())) {
					//原生alert
					alert(arrParam[1]);
					eval(arrParam[2]);
				} else{
					//自定義alert，需要給callback
					alert(arrParam[1], function(){
						eval(arrParam[2]);
					});
				}
				if(document.getElementById("userPassword"))
					document.getElementById("userPassword").focus();
			}
		});
	}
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
	//alert(theLocale);
	if(theUserPassword.value == ""){
		if(theLocale=="zh_TW")
			alert("請務必輸入「新密碼」。");
		else if(theLocale=="zh")
			alert("请务必输入「新密码」。");
		else if(theLocale=="en")
			alert("Please enter the New Password.");
		theUserPassword.focus();
		bPass = false;
	}else if(theUserPassword.value != theConfirmPassword.value){
		if(theLocale=="zh_TW")
			alert("「新密碼」與「確認密碼」不一致，請重新輸入。");
		else if(theLocale=="zh")
			alert("「新密码」与「确认密码」不一致，请重新输入。");
		else if(theLocale=="en")
			alert("Confirm New Password is incorrect.");
		theUserPassword.focus();
		bPass = false;
	}else if(theUserPassword.value.indexOf(" ") == 0 || theUserPassword.value.indexOf(" ") == (theUserPassword.value.length-1)){
		if(theLocale=="zh_TW")
			alert("密碼第一碼或最後一碼不可有空白字元。");
		else if(theLocale=="zh")
			alert("密码第一码或最后一码不可有空格符。");
		else if(theLocale=="en")
			alert("The first character or the last character can not be space.");
		
		theUserPassword.focus();
		bPass = false;
	}
	if(bPass)
		bPass = chkAlternateEmail(theLocale);
	return bPass;
}
function chkAlternateEmail(locale){ //給客製用，例如高餐旅
	return true;
}
//==忘記密碼==
function passwordForgotWin(){
	var pwdWin = window.open("passwordForgotForm.do","pwdWin","left=50,top=50,width=350,height=240,scrollbars=yes,resizable=yes");
	pwdWin.focus();
}
//==新忘記密碼檢查==
function passwordForgotNew(){
	document.getElementById("submit").disabled = true;
	document.getElementById("cancel").disabled = true;
	dojo.xhrPost({ 
		url: "passwordForgotNew.do",
		form: "forgotPwForm",
		load: function(response, ioArgs) {
			var param = response.split("|");
			if(param[0]==1){
				alert(param[1]);
				window.close();
			}else if(param[0]==2){
				document.getElementById("display").innerHTML = param[1];
			}else{
				alert(param[1]);
				document.getElementById("submit").disabled = false;
				document.getElementById("cancel").disabled = false;
			}
		}
	});
}
//==舊忘記密碼檢查==
function passwordForgotChk(){
	dojo.xhrPost({ 
		url: "passwordForgotChk.do",
		form: "forgotPwForm",
		load: function(response, ioArgs) {
			var param = response.split("/");
			alert(param[1]);
			if(param[0]==1){
				window.close();
			}
		}
	});
}
//==密碼顯示小眼睛==
function pwdShowHide(imgId){
	var input = null;
	var imgs = document.getElementById(imgId);
	if(imgId == 'eyes'){
		input = document.getElementById('userPassword');
	}else if (imgId == 'eyes2'){
		input = document.getElementById('confirmPassword');
	}else if (imgId == 'eyes3'){
		input = document.getElementById('securityUserPw');
	}
	if (input.type == 'text') {
		input.type = 'password';
		imgs.src = 'images/pwdhide.png';
	}else{
		input.type = 'text';
		imgs.src = 'images/pwdshow.png';
	}
}