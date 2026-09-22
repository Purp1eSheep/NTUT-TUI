//====點選「傳送即時訊息」，開啟訊息視窗=====
function popupImWin(to_user_id){
	nbgDialogPopup("imIndex.do?toUserId="+to_user_id,"即時訊息");
}
function __popupImWin(to_user_id){
	var winName = to_user_id.replace(/[-]+/g,"");
	winName = winName.replace(/[.]+/g,"");
	winName = winName.replace(/[@]+/g,"");
	
	/*
	var theForm = document.imForm;
	theForm.toUserId.value = to_user_id;
	theForm.target = 'win'+winName;
	theForm.action = "instantMessageForm.do";
	theForm.submit();
	*/
	if(!eval("window.win"+winName) || eval("win"+winName+".closed")){
		eval("window.win"+winName+"= window.open('instantMessageForm.do?toUserId='+to_user_id,'win'+winName,'left=200,top=200,width=500,height=400,scrollbars=yes,resizable=yes')");
		//eval("window.win"+winName+"= window.open('','win'+winName,'left=200,top=200,width=500,height=400,scrollbars=yes,resizable=yes')");
		//alert(1);
		eval("window.win"+winName+".focus()");
		//alert(2);
		theForm.submit();
	}else{
		eval("window.win"+winName+".focus()");
	}
}
/*
//====點選「啟動語音」，開啟Kokome視窗=====
function popupKokomeWin(to_user_id,state){
	var winName = to_user_id.replace(/[-]+/g,"");
	winName = winName.replace(/[.]+/g,"");
	winName = winName.replace(/[@]+/g,"");
	if(!eval("window.win"+winName) || eval("win"+winName+".closed")){
		eval("window.win"+winName+"= window.open('instantMessageForm.do?toUserId='+to_user_id+'&kokome='+state,'win'+winName,'left=200,top=200,width=500,height=400,scrollbars=yes,resizable=yes')");
		eval("window.win"+winName+".focus()");
	}else{
		eval("window.win"+winName+".focus()");
	}
}
*/
//====傳送訊息======
function imSend(){
	var theForm = document.formImSend;
	if(theForm.imInput.value != ""){
		dojo.xhrPost({ 
			url:"imSend.do",
			form:theForm,
			load:function(response, ioArgs){
				//alert(response);
				if(response.indexOf("SUCCESS")==0){
					//===成功===
					theForm.imInput.value = "";
					imDisplay();
					if(response == "SUCCESS_OFFLINE")
						alert("對方目前為「離線」狀態。\n若您傳送訊息給對方，對方將在下次登入時收到您的訊息。");
				}else{
					alert("系統發生錯誤，請洽系統管理者。");
				}
			}
		});
	}
}
//====顯示訊息======
function imDisplay(){
	var theForm = document.formImSend;
	dojo.xhrPost({ 
		url : "imDisplay.do",
		form:theForm,
		load : function(response, ioArgs){
			//alert(response);
			//document.getElementById("divImContent").innerHTML += response;
			messageFrame.document.getElementById("divMessageDispaly").innerHTML += response;
			//===自動捲至最下方====
			messageFrame.scrollTo(0,1000000);
			
		}
	});
}
//====傳送訊息======
function instantMessageSend(){
	var theMsg = document.getElementById("message").value;
	if(theMsg != ""){
		var theToUserId = document.getElementById("toUserId").value;
		var theToUserName = document.getElementById("toUserName").value;
		theToUserName = theToUserName;
		theMsg = theMsg;
		dojo.xhrPost({ 
			url : "instantMessageSend.do",
			content: {toUserId:theToUserId,toUserName:theToUserName,messageContent:theMsg},
			load : function(response, ioArgs){
				//alert(response);
				var param = response.split("/");
				//====param[1]：留言狀態；param[2]:留言對象id========
				if(param[1] == "0"){
					//=====留言完成========
					document.getElementById("message").value = "";
					instantMessageDisplay();
				}else if(param[1] == "1"){
					//=====留言對象為「離線」========
					if(document.getElementById("offline").value == "false")
						alert("對方目前為「離線」狀態。\n若您傳送訊息給對方，對方將在下次登入時收到您的訊息。");
					else
						document.getElementById("offline").value = "true";
					document.getElementById("message").value = "";
					instantMessageDisplay();
				}else if(param[1] == "2"){
					//======留言對象為自己，不允許=========
					alert("無法開啟對自己的對話框。\n請選擇其他聯絡人。");
				}
			}
		});
	}else{
		instantMessageDisplay();
	}	
}
//====顯示訊息======
function instantMessageDisplay(){
	var theToUserId = document.getElementById("toUserId").value;
	var theToUserName = document.getElementById("toUserName").value;
	theToUserName = encodeURIComponent(theToUserName);
	dojo.xhrPost({ 
		url : "instantMessageDisplay.do",
		content: {toUserId:theToUserId,toUserName:theToUserName},
		load : function(response, ioArgs){
			//alert(response);
			if(response == "<TIMEOUT>"){
				//clearInterval(timerIm);
				document.getElementById("message").disabled = true;
				document.getElementById("message").value = "您的系統母視窗已被「關閉」或「離開」，無法再進行對話。";
				document.getElementById("buttonImSend").disabled = true;
				alert("您的系統母視窗已被「關閉」或「離開」，無法再進行對話。");
			}else{
				//alert(response);
				if(response.indexOf("<JOINNET-REQUEST>")>0){
					var arrTemp = response.split("_");
					var muid = opener.document.getElementById("muid").value;
					isJoinnet = false;
					if(muid != arrTemp[1]){
						isJoinnet = true;
					}else{
						isJoinnet = false;
						window.close();
					}
					if(isJoinnet){
						//alert("isJoinnet..."+isJoinnet);
						var winJoinnet = window.open("toJsp.do?jsp=joinnetGuest&ownerUid="+arrTemp[1]+"&ownerName="+encodeURIComponent(arrTemp[2])+"&meetingid="+arrTemp[3],"winJoinnet",'left=200,top=200,width=500,height=400,scrollbars=yes,resizable=yes');
						winJoinnet.focus();
						window.close();
					}
				}else{
					messageFrame.document.getElementById("divMessageDispaly").innerHTML += response;
					//===自動捲至最下方====
					messageFrame.scrollTo(0,1000000);
					
				}
			}
		}
	});
}

//=====按下Enter======
function messageKeyDown(e){
	if (e.keyCode == 13) {
		instantMessageSend();
	}
}
//=====按下Enter======
function imKeyDown(e){
	if (e.keyCode == 13) {
		imSend();
	}
}
//alert(1);
//===對話紀錄===
function imLog(range){
	//alert(2);
	var toUserId = document.getElementById("toUserId").value;
	//alert("toUserId..."+toUserId);
	eipDialogPopup("imLog.do?toUserId="+toUserId+"&range="+range,"對話紀錄");

}

//20250821 對話紀錄日期篩選改用日期選擇器
function imLogSearch(){
	var queryString = "";
	var thisForm = document.getElementById("imLogSearchForm");
	var toUserId = document.getElementById("toUserId").value;
	if(thisForm){
		var formData = new FormData(thisForm);
	    queryString = new URLSearchParams(formData).toString();
	}
	
	eipDialogPopup("imLog.do?toUserId="+toUserId+"&"+queryString,"對話紀錄");
}