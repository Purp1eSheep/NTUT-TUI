// 線上使用者清單
function sessionInfo(){
	var thetime = (new Date()).getTime();
	dojoAjaxHref("sessionInfo.do?thetime="+thetime);
}
// 線上使用者清單(新)
function sessionInfo2(){
	var thetime = (new Date()).getTime();
	if(document.getElementById("selSessionDev")){
		// 有裝置條件
		//alert(document.getElementById("selSessionDev").value);
		dojoAjaxHref("sessionInfo2.do?dev="+document.getElementById("selSessionDev").value+"&thetime="+thetime);
	}else{
		// 無裝置條件
		dojoAjaxHref("sessionInfo2.do?thetime="+thetime);
	}
}
//=====檢查「在線」使用者=======
function sessionCheck(){
	var allPerson = document.getElementsByName("orgPerson");
	var thePerson = "";
	//alert(allPerson.length);
	if(allPerson.length > 0){
		for(var i=0;i<allPerson.length;i++){
			thePerson += allPerson[i].value + ",";
		}
	}
	//alert(thePerson);
	request_session = createRequest();
	var url = "sessionCheck.do";
	request_session.onreadystatechange = showSessionCheck;
	request_session.open("POST",url,true);
	request_session.setRequestHeader("Content-Type","application/x-www-form-urlencoded");
	request_session.send("");
}
function showSessionCheck(){
	if(request_session.readyState == 4){
		if(request_session.status == 200){
			var response = request_session.responseText;
			//alert(response);
			var param = response.split("#");
			//====判斷param[1]=====
			if(param[1] == "0"){
				//alert(2);
				//====1.param[1]=0：表示無人留言給自己=====
				//====1-1.則 param[2]:線上人員  param[3]：離線人員  param[4]：忙碌人員=========
				var arrOn = param[2].split("/");
				var arrOff = param[3].split("/");
				var arrBusy = param[4].split("/");

				var treeImgPath = getTreeImgPath();
				//====顯示線上人員圖示=======
				for(var i=0;i<arrOn.length;i++){
					//alert("on.."+arrOn[i]);
					if(arrOn[i] != ""){
						var personTemp = document.getElementById("orgPerson-"+arrOn[i]);
						if(personTemp != null){
							personTemp.src = treeImgPath + "person_on.png";
						}
					}
				}

				//====顯示離線人員圖示=======
				for(var i=0;i<arrOff.length;i++){
					//alert("off.."+arrOff[i]);
					if(arrOff[i] != ""){
						var personTemp = document.getElementById("orgPerson-"+arrOff[i]);
						if(personTemp != null){
							personTemp.src = treeImgPath + "person_off.png";
						}
					}
				}

				//====顯示忙碌人員圖示=======
				for(var i=0;i<arrBusy.length;i++){
					if(arrBusy[i] != ""){
						var personTemp = document.getElementById("orgPerson-"+arrBusy[i]);
						if(personTemp != null){
							personTemp.src = treeImgPath + "person_busy.png";
						}
					}
				}
			}else if(param[1] == "1"){
				//alert(3);
				//====2.param[1]=1：表示有人留言給自己=====
				//====2-1.則 param[2]:留言者=========
				var arrFrom = param[2].split("/");
				for(var i=0;i<arrFrom.length;i++){
					if(arrFrom[i] != ""){
						//====開啟訊息視窗======
						popupImWin(arrFrom[i]);
//						var winName = arrFrom[i].replace(/[-]+/g,"");
//						winName = winName.replace(/[.]+/g,"");
//						winName = winName.replace(/[@]+/g,"");
//						if(!eval("window.win"+winName) || eval("win"+winName+".closed")){
//							var timeoutWinOpen = setTimeout("winOpenCheck()",3000);		/*3秒後呼叫winOpenCheck()，單位：千分之一秒*/
//							document.getElementById("winOpenFlag").value = "1";
//						}
					}
				}
			}
		}else{
			//showErrorMsg("sessionCheck.do", request_session.status);
		}
	}
}
//====取得圖片路徑，for景文嶺東客制======
function getTreeImgPath(){
	return "images/tree/";
}

