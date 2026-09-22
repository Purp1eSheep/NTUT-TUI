function calScreenListener(){
	if(document.getElementById("divCalInitMenu") && window.innerWidth < 680 && document.getElementById("calMode").value != "0"){
		calModeTask(document.getElementById("calDate").value);
	}
}
function calSyncAuthValid(){
	dojo.xhrPost({ 
		url: "calSyncStatus.do",
		load: function(response, ioArgs) {
			if(authCheck)
				clearTimeout(authCheck);
			if(response == null || response == ""){

			}else{
				if(response.indexOf("<img src=") == -1){
					if(response.indexOf("請重新執行驗證操作") > 0){
						try{
							$.confirm({
								title: "",
							    content: "行事曆與Google同步驗證未完成或已失效，是否立刻進行重新驗證？",
							    buttons: {
							        是: function () {
										dojoAjaxHref("calInit.do?initMode=calSyncMgr('')");
							        },
							        否: function () {
						
							        }
							    }
							});
						}catch(err){
							if(confirm("行事曆與Google同步驗證未完成或已失效，是否立刻進行重新驗證？")){
								dojoAjaxHref("calInit.do?initMode=calSyncMgr('')");
							}
						}
					}
				}else{
					var authCheck = setTimeout("calSyncAuthValid()", 2000);
				}
			}
		}
	});
}
function calSyncSettingConfirm(key){
	dijit.byId("calSyncWarnDialog").hide();
	if(key == "1"){
		dojoAjaxHref("calInit.do?initMode=calSyncMgr('')");
	}else{
		dojo.xhrPost({ 
			url: "calModeSave.do",
			content: {key: key},
			load: function(response, ioArgs) {

			}
		});
	}
}
function calUserMgr(){
	dojoAjaxHref("calUserMgr.do");
}
function calUserAciEdit(title, calDn){
	nbgDialogPopup("calUserAciEdit.do?calDn="+encodeURIComponent(calDn), "<span style='font-size:11pt'>" + title + "權限設定</span>");
}
//=====點選組織節點 for 選「會員」========
function calUserAciOption(orgType, orgName, orgDn, level){
	if(orgType != "PERSON"){ //====點選非人=====
		calSubTreeShow(orgType , orgDn, "calUserAciOption", "false", level);
	}else{
		document.getElementById("calAciType1").checked = true;
		var theElements = document.body.getElementsByClassName("orgtreeItemOption");
		for(var i=0; i<theElements.length; i++){
			if(theElements[i].id.indexOf("orgAct") == 0 && theElements[i].firstChild){
				theElements[i].removeChild(theElements[i].firstChild);
			}
		}
		var theDnArray = document.getElementsByName("calAciMember");
		var read = false;
		var full = false;
		for(var i=0; i<theDnArray.length; i++){
			if(theDnArray[i].value == orgDn + "/READ"){
				read = true;
			}else if(theDnArray[i].value == orgDn + "/FULL"){
				full = true;
			}
		}
		var theOrgAct = document.getElementById("orgAct" + level);
		var newDiv = document.createElement("div");
		var sTemp = "<div class=\"eipEasyAciBox\">自己</div>";
		if(orgDn.indexOf(document.getElementById("calOwner").value) != 0){
			sTemp = "<div id=\"divFull" + level + "\" class=\"eipEasyAciBox\" style=\"border:" + (full ? "1px solid #FF0000" : "") + "\"><a href=\"javascript:void(0)\" onClick=\"calAciSelect('" + level + "', this);calAciAdd('" + orgType + "','" + orgName + "','" + orgDn + "','FULL')\">完整權限</a></div>";
			sTemp += "<div id=\"divRead" + level + "\" class=\"eipEasyAciBox\" style=\"border:" + (read ? "1px solid #FF0000" : "") + "\"><a href=\"javascript:void(0)\" onClick=\"calAciSelect('" + level + "', this);calAciAdd('" + orgType + "','" + orgName + "','" + orgDn + "','READ')\">讀取權限</a></div>";
		}
		newDiv.innerHTML = sTemp;
		theOrgAct.appendChild(newDiv);
	}
}
function calSmallBox(date){
	if(document.getElementById("div_calSmallContent")){
		dijit.byId("div_calSmallContent").set("href", "calSmallBox.do?calDate=" + date);
	}else{
		dijit.byId("div_calendarSmallContent").set("href", "calSmallBox.do?calDate=" + date);
	}
}
function calSmallBoxToInit(date){
	dojoAjaxHref("calInit.do?initDate=" + date);
}
//====點選「新增」公務行事曆====
function calPublicEdit(calDn){
	if(calDn == '' && document.getElementById("calShareMgr")){
		calModeDay(document.getElementById("calDate").value);
	}
	if(document.getElementById("dialogModal")){
		if(calDn == ""){
			dialogShow("calPublicEdit.do?calDn=", "新增共用行事曆", "modal-lg");
		}else{
			dialogShow("calPublicEdit.do?calDn=" + encodeURIComponent(calDn), "修改共用行事曆", "modal-sm");
		}
	}else{
		nbgDialogPopup("calPublicEdit.do?calDn=" + encodeURIComponent(calDn), "<span style='font-size:11pt'>共用行事曆設定</span>");
	}
}
function calPublicAdd(){
	const inputs = document.querySelectorAll('#calPublicAciForm input[name^="calName_"]');
	const isAtLeastOneFilled = Array.from(inputs).some(input => input.value.trim() !== "");
	if(!isAtLeastOneFilled){
		alert("名稱請至少填寫一個");
	}else{
		document.getElementById("divBtn").style.display = "none";
		document.getElementById("divMsg").style.display = "";
		dojo.xhrPost({ 
			url: "calPublicSave.do",
			form: "calPublicAciForm",
			load: function(response, ioArgs) {
				calPublicAciSave(response);
			}
		});
	}
}
function calPublicSave(){
	const inputs = document.querySelectorAll('#calPublicForm input[name^="calName_"]');
	const isAtLeastOneFilled = Array.from(inputs).some(input => input.value.trim() !== "");
	if(!isAtLeastOneFilled){
		alert("名稱請至少填寫一個");
	}else{
		document.getElementById("divBtn").style.display = "none";
		document.getElementById("divMsg").style.display = "";
		dojo.xhrPost({ 
			url: "calPublicSave.do",
			form: "calPublicForm",
			load: function(response, ioArgs) {
				if(document.getElementById("dialogModal")){
					dialogHide();
				}else{
					nbgDialogClose();
				}
				dijit.byId("divCalShare").refresh();
				if(dijit.byId("calPublicItem"))
					dijit.byId("calPublicItem").set("href", "calSystemMgr.do?mgrType=1");
				if(dijit.byId("calManagerDisplay"))
					dijit.byId("calManagerDisplay").set("href", "calSystemMgr.do?mgrType=1");
			}
		});
	}
}
//====點選「刪除」公務行事曆====
function calPublicDel(calDn,calName){
	try{
		$.confirm({
			title: "",
		    content: "確定要刪除「" + calName + "」？",
		    buttons: {
		        確定: function () {
					dojo.xhrPost({ 
						url : "calPublicDel.do",
						content: {calDn: calDn},
						load : function(response, ioArgs) {
							dijit.byId("divCalShare").refresh();
							if(dijit.byId("calPublicItem"))
								dijit.byId("calPublicItem").set("href", "calSystemMgr.do?mgrType=1");
							if(dijit.byId("calManagerDisplay"))
								dijit.byId("calManagerDisplay").set("href", "calSystemMgr.do?mgrType=1");
						}
					});
		        },
		        取消: function () {
	
		        }
		    }
		});
	}catch(err){
		if(confirm("確定要刪除？")){
			dojo.xhrPost({ 
				url : "calPublicDel.do",
				content: {calDn: calDn},
				load : function(response, ioArgs) {
					dijit.byId("divCalShare").refresh();
					if(dijit.byId("calPublicItem"))
						dijit.byId("calPublicItem").set("href", "calSystemMgr.do?mgrType=1");
				}
			});
		}
	}
}
//====「權限設定」====
function calPublicAciEdit(title, calDn){
	if(document.getElementById("calShareMgr")){
		calModeDay(document.getElementById("calDate").value);
	}
	if(document.getElementById("dialogModal")){
		dialogShow("calPublicAciEdit.do?calDn="+encodeURIComponent(calDn), title + "權限設定", "modal-lg");
	}else{
		nbgDialogPopup("calPublicAciEdit.do?calDn="+encodeURIComponent(calDn), "<span style='font-size:11pt'>" + title + "權限設定</span>");
	}
}
//====「權限設定」存檔====
function calPublicAciSave(calDn){
	dojo.xhrPost({ 
		url : "calPublicAciSave.do",
		form: "calPublicAciForm",
		content: {calDn: calDn},
		handleAs : "json",
		load : function(response, ioArgs) {
			if(response.returnMsg != null && response.returnMsg != ""){
				alert(response.returnMsg);
			}
			if(response.success){
				dijit.byId("divCalShare").refresh();
				if(dijit.byId("calPublicItem"))
					dijit.byId("calPublicItem").set("href", "calSystemMgr.do?mgrType=1");
				if(dijit.byId("calManagerDisplay"))
					dijit.byId("calManagerDisplay").set("href", "calSystemMgr.do?mgrType=1");
				if(document.getElementById("btnCalPublicAdd")){
					if(document.getElementById("dialogModal")){
						dialogHide();
					}else{
						nbgDialogClose();
					}
				}
			}
		}
	});
}
//====點選組織節點 for 選「會員」====
function calPubAciOption(orgType, orgName, orgDn, level){
	if(orgType != "PERSON" && orgType != "GROUP"){ //====點選非人=====
		orgtreeNext(orgType , orgDn, level);
	}else{
		if(document.getElementById("calAciType1"))
			document.getElementById("calAciType1").checked = true;
		var theElements = document.body.getElementsByClassName("orgtreeItemOption");
		for(var i=0; i<theElements.length; i++){
			if(theElements[i].id.indexOf("orgAct") == 0 && theElements[i].firstChild){
				theElements[i].removeChild(theElements[i].firstChild);
			}
		}
		var theDnArray = document.getElementsByName("calPublicAciMember");
		var read = false;
		var full = false;
		for(var i=0; i<theDnArray.length; i++){
			if(theDnArray[i].value == orgDn + "/READ"){
				read = true;
			}else if(theDnArray[i].value == orgDn + "/FULL"){
				full = true;
			}
		}
		var theOrgAct = document.getElementById("orgAct" + level);
		var newDiv = document.createElement("div");
		var sTemp = "<div id=\"divFull" + level + "\" class=\"eipEasyAciBox\" style=\"border:" + (full ? "1px solid #FF0000" : "") + "\"><a href=\"javascript:void(0)\" onClick=\"calAciSelect('" + level + "', this);calPublicAciAdd('" + orgType + "','" + orgName + "','" + orgDn + "','FULL')\">完整權限</a></div>";
		sTemp += "<div id=\"divRead" + level + "\" class=\"eipEasyAciBox\" style=\"border:" + (read ? "1px solid #FF0000" : "") + "\"><a href=\"javascript:void(0)\" onClick=\"calAciSelect('" + level + "', this);calPublicAciAdd('" + orgType + "','" + orgName + "','" + orgDn + "','READ')\">讀取權限</a></div>";
		newDiv.innerHTML = sTemp;
		theOrgAct.appendChild(newDiv);
	}
}
function calAciSelect(lv, dom){
	document.getElementById("divRead" + lv).style.border = "1px solid #FFF";
	document.getElementById("divFull" + lv).style.border = "1px solid #FFF";
	dom.parentNode.style.border = "1px solid #FF0000";
}
//====新增會員====
function calPublicAciAdd(memberType, memberName, memberDn, aciRight){
	var aciReadNodes = document.getElementById("calAciREAD").childNodes;
	var aciFullNodes = document.getElementById("calAciFULL").childNodes;
	var memberId = memberDn.substring(3, memberDn.indexOf(","));
	var newDiv = document.createElement("div");
	var sTemp = "";
	sTemp += "<button type='button' id='div" + memberDn + "' class='eipBtn' onClick=\"calPublicAciDel('" + memberDn + "','" + aciRight + "')\">";
	sTemp += "<input type='hidden' name='calPublicAciMember' value='" + memberDn + "/" + aciRight + "'>";
	if(memberType == "GROUP"){
		sTemp += "<img src='images/portal/images/group2.svg' style='width:32px; align-self:center; margin:auto .5rem auto auto;'>";
	}else{
		sTemp += "<img src='photoView.do?realname=&showName=" + memberName + "&id=" + memberId + "' style='width:32px; border-radius:50%; align-self:center; margin:auto .5rem auto auto;'>";
	}
	sTemp += memberName;
	sTemp += "<img src='images/cal/clear.png' style='align-self:center; margin:auto .5rem;'></button>";
	if(aciRight == "READ"){
		for(var i=0; i<aciFullNodes.length; i++){
			if(aciFullNodes[i].id == "div" + memberDn){
				document.getElementById("calAciFULL").removeChild(aciFullNodes[i]);
			}
		}
		var exist = false;
		for(var i=0; i<aciReadNodes.length; i++){
			if(aciReadNodes[i].id == "div" + memberDn){
				exist = true;
			}
		}
		if(!exist){
			document.getElementById("calAciREAD").innerHTML += sTemp;
			if(!document.getElementById("btnCalPublicAdd")){
				let calAciType = document.getElementById("calAciType");
				if(calAciType)
					calAciType.checked = true;
				calPublicAciSave(document.getElementById("calDn").value);
			}
		}
	}else if(aciRight == "FULL"){
		for(var i=0; i<aciReadNodes.length; i++){
			if(aciReadNodes[i].id == "div" + memberDn){
				document.getElementById("calAciREAD").removeChild(aciReadNodes[i]);
			}
		}
		var exist = false;
		for(var i=0; i<aciFullNodes.length; i++){
			if(aciFullNodes[i].id == "div" + memberDn){
				exist = true;
			}
		}
		if(!exist){
			document.getElementById("calAciFULL").innerHTML += sTemp;
			if(!document.getElementById("btnCalPublicAdd")){
				let calAciType = document.getElementById("calAciType");
				if(calAciType)
					calAciType.checked = true;
				calPublicAciSave(document.getElementById("calDn").value);
			}
		}
	}
}
//====刪除會員====
function calPublicAciDel(aciMember, aciRight){
	var domParent = document.getElementById("calAci" + aciRight);
	var domChild = document.getElementById("div" + aciMember);
	domParent.removeChild(domChild);
	var theElements = document.body.getElementsByClassName("orgtreeItemOption");
	for(var i=0; i<theElements.length; i++){
		if(theElements[i].id.indexOf("orgAct") == 0 && theElements[i].firstChild){
			theElements[i].removeChild(theElements[i].firstChild);
		}
	}
	if(!document.getElementById("btnCalPublicAdd"))
		calPublicAciSave(document.getElementById("calDn").value);
}
//=======展開ORG tree============
function calSubTreeShow(orgType, orgDn, orgAct, showCb, level){
	var orgCn = orgDn.substring(orgDn.indexOf("=") + 1, orgDn.indexOf(","));
	var divSub = document.getElementById("org" + level);
	if(document.getElementById(orgType + "_" + orgCn).className == "eipOrgSubShow"){ //====若資料夾下無資料，則「顯示」下一層資料========
		var newDiv = document.createElement("div");
		newDiv.innerHTML = "<img src='images/loading1.gif'>";
		divSub.appendChild(newDiv);
		document.getElementById(orgType + "_" + orgCn).className = "eipOrgSubHide";
		dojo.xhrPost({ 
			url: "orgtreeNext.do",
			content: {orgType: orgType, orgDn: orgDn, level: level},
			load: function(response, ioArgs){
				divSub.removeChild(divSub.firstChild);
				newDiv = document.createElement("div");
				newDiv.innerHTML = response;
				divSub.appendChild(newDiv);
			}
		});
	}else{ //====若資料夾下有資料，則「清空」資料========
		divSub.removeChild(divSub.firstChild);
		document.getElementById(orgType + "_" + orgCn).className = "eipOrgSubShow";
	}
}
//====點選上方「行事曆」====
var syncRefresh;
function calInit(){
	dojoAjaxHref("calInit.do");
}
function calShareConfirm(id, confirm){
	dojo.xhrPost({ 
		url: "calShareConfirm.do",
		content: {id: id, confirm: confirm},
		load: function(response, ioArgs) {
			calInit();
		}
	});
}
function calShareCancel(name, id){
	try{
		$.confirm({
			title: "",
		    content: "確定要註銷" + name + "分享給你的權限？",
		    buttons: {
		        確定: function () {
					dojo.xhrPost({
						url: "calShareConfirm.do",
						content: {id: id, confirm: '0'},
						load: function(response, ioArgs){
							calInit();
						}
					});
		        },
		        取消: function () {
	
		        }
		    }
		});
	}catch(err){
		if(confirm("確定要註銷" + name + "分享給你的權限？")){
			dojo.xhrPost({
				url: "calShareConfirm.do",
				content: {id: id, confirm: '0'},
				load: function(response, ioArgs){
					calInit();
				}
			});
		}
	}
}
//====新增行程介面====
function calAddForm(time, date){
	if(document.getElementById("dialogModal")){
		dialogShow("calEdit.do?date=" + date + "&addTime=" + time, "新增行程");
	}else{
		nbgDialogPopup("calEdit.do?date=" + date + "&addTime=" + time, "<span style='font-size:11pt'>編輯行程</span>");
		dijit.byId("eipDialog").destroyDescendants();
	}
}
function calAllDayForm(date){
	if(document.getElementById("dialogModal")){
		dialogShow("calEdit.do?date=" + date + "&addTime=08:00&allDay=1", "編輯行程");
	}else{
		nbgDialogPopup("calEdit.do?date=" + date + "&addTime=08:00&allDay=1", "<span style='font-size:11pt'>編輯行程</span>");
		dijit.byId("eipDialog").destroyDescendants();
	}
}
function calAllDaySwitch(){
	if(document.getElementById('calAllDay').checked){
		dijit.byId('dojoSTime').domNode.style.display = "none";
		dijit.byId('dojoETime').domNode.style.display = "none";
	}else{
		dijit.byId('dojoSTime').domNode.style.display = "";
		dijit.byId('dojoETime').domNode.style.display = "";
	}
}
function calCycleEdit(mode){
	if(document.getElementById("dialogModal2")){
		if(mode != "" || document.getElementById("calCycleMsg").value == ""){
			var cycleStart = document.getElementById("calDateStart").value;
			dialogShow2("calCycleEdit.do?cycleMode=" + mode + "&cycleStart=" + encodeURIComponent(cycleStart), "週期設定", "", "", "calCycleConfirm()");
		}else{
			if(location.href.includes('cloudPortal.do')){
				alert('請先刪除已選週期，再進行選擇');
				return;
			}
			dialogShow2("calCycleEdit.do?" + dojo.formToQuery("calEditForm"), "週期設定", "", "", "calCycleConfirm()");
		}
	}else{
		var dialog = dijit.byId("eipDialog");
		dialog.titleNode.innerHTML = "<span style='font-size:11pt'>週期設定</span>";
		if(mode != "" || document.getElementById("calCycleMsg").value == ""){
			var cycleStart = document.getElementById("calDateStart").value;
			dialog.set("href", "calCycleEdit.do?cycleMode=" + mode + "&cycleStart=" + encodeURIComponent(cycleStart));
		}else{
			dialog.set("href", "calCycleEdit.do?" + dojo.formToQuery("calEditForm"));
		}
		dialog.refresh();
		dialog.show();
	}
}
function calCycleConfirm(){
	var pass = true;
	if(document.getElementById("cycleTimes")){
		var mode = document.getElementById("calCycleMode");
		var option1 = document.getElementById("calCycleOption1");
		var option2 = document.getElementById("calCycleOption2");
		var option3 = document.getElementById("calCycleOption3");
		var option4 = document.getElementById("calCycleOption4");
		var modes = document.getElementsByName("cycleMode");
		var options1 = document.getElementsByName("cycleOption1");
		var options2 = document.getElementsByName("cycleOption2");
		var options3 = document.getElementsByName("cycleOption3");
		var options4 = document.getElementsByName("cycleOption4");
		var cycleMsg = "";
		if(modes[0].checked){ //====每日====
			mode.value = "0";
			if(options1[0].checked){
				if(isNaN(options2[0].value) || options2[0].value*1 < 0){
					alert("「天數」請填寫正整數！");
					options2[0].focus();
					pass = false;
				}else{
					option1.value = "0";
					option2.value = options2[0].value;
					option3.value = "";
					option4.value = "";
					cycleMsg = "每" + escape(options2[0].value) + "天";
				}
			}else{
				option1.value = "1";
				option2.value = "";
				option3.value = "";
				option4.value = "";
				cycleMsg = "每一工作天";
			}
		}else if(modes[1].checked){ //====每週====
			mode.value = "1";
			//===檢查週數是否數字======
			if(isNaN(options1[0].value) || options1[0].value*1 < 0){
				alert("「週數」請輸入正整數。");
				thisform.options1[0].focus();
				pass = false;
			}else{
				var dayOfWeek = new Array("週日", "週一", "週二", "週三", "週四", "週五", "週六");
				var sTemp = "";
				var cycleMsg = "";
				for(var i=0; i<options2.length; i++){
					if(options2[i].checked){
						sTemp += options2[i].value + ",";
						cycleMsg += "、" + dayOfWeek[i];
					}
				}
				if(sTemp == ""){
					alert("請勾選星期幾。");
					pass = false;
				}else{
					option1.value = options1[0].value;
					option2.value = sTemp;
					option3.value = "";
					option4.value = "";
					cycleMsg = "每" + escape(options1[0].value) + "週的" + cycleMsg.substring(1);
				}
			}
		}else if(modes[2].checked){ //====每月====
			mode.value = "2";
			if(options1[0].checked){
				option1.value = "0";
				option2.value = options2[0].value;
				option3.value = options3[0].value;
				option4.value = "";
				cycleMsg = "每" + escape(option2.value) + "個月的" + escape(option3.value) + "日";
			}else{
				var optionItems1 = new Array("最後", "第一", "第二", "第三", "第四");
				var optionItems2 = new Array("星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "日");
				option1.value = "1";
				option2.value = options2[1].value;
				option3.value = options3[1].value;
				option4.value = options4[0].value;
				cycleMsg = " 每" + escape(option2.value) + "個月的" + optionItems1[(option3.value*1)] + optionItems2[(option4.value*1)];
			}
		}else if(modes[3].checked){ //====每年====
			mode.value = "3";
			if(options1[0].checked){
				option1.value = "0";
				option2.value = options2[0].value;
				option3.value = options3[0].value;
				option4.value = options4[0].value;
				cycleMsg = "每" + escape(option2.value) + "年的" + escape(option3.value) + "月" + escape(option4.value) + "日";
			}else if(options1[1].checked){
				var optionItems1 = new Array("最後", "第一個", "第二個", "第三個", "第四個");
				var optionItems2 = new Array("星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "日");
				option1.value = "1";
				option2.value = options2[1].value;
				option3.value = options3[1].value;
				option4.value = options4[1].value;
				cycleMsg = "每年" + escape(option2.value) + "月的" + optionItems1[(option3.value*1)] + optionItems2[(option4.value*1)];
			}
		}
		if(pass){ //====判斷循環週期====
			var endMode = document.getElementById("calCycleEndMode");
			var endDate = document.getElementById("calCycleEndDate");
			var endTimes = document.getElementById("calCycleEndTimes");
			var cycleStart = document.getElementById("cycleDateStart").value;
			document.getElementById("calCycleStart").value = cycleStart;
			var cycleEndModes = document.getElementsByName("cycleEndMode");
			if(cycleEndModes[0].checked){
				endMode.value = "0";
				var cycleEnd = document.getElementById("cycleDateEnd");
				if(cycleEnd.value == "" || cycleEnd.value.length != 10){
					alert("「結束日期」格式錯誤，請重新輸入。");
					cycleEnd.focus();
					pass = false;
				}else if(cycleEnd.value < cycleStart.value){
					alert("起始日期不應該大於結束日期。");
					cycleEnd.focus();
					pass = false;
				}else{
					cycleMsg += "，於" + escape(cycleEnd.value) + "結束";
					var div = document.createElement("div");
					div.setAttribute("class", "grey-box");
					div.textContent = cycleMsg;
					var cancelBtn = document.createElement("button");
					cancelBtn.setAttribute("type", "button");
					cancelBtn.setAttribute("onClick", "calCycleCancel()");
					cancelBtn.setAttribute("class", "ms-auto btn-close btn-close-rounded");
					div.appendChild(cancelBtn);
					var parent = document.getElementById("divCycleMsg");
					if(parent.hasChildNodes()){
						parent.replaceChild(div, parent.firstChild);
					}else{
						parent.appendChild(div);
					}
					document.getElementById("calCycleMsg").value = cycleMsg;
					endDate.value = cycleEnd.value;
					endTimes.value = "10";
					if(document.getElementById("dialogModal")){
						dialogHide2();
					}else{
						dijit.byId("eipDialog").hide();
					}
				}
			}else if(cycleEndModes[1].checked){
				endMode.value = "1";
				var cycleTimes = document.getElementById("cycleTimes");
				if(isNaN(cycleTimes.value) || cycleTimes.value == ""){
					alert("請輸入正確的「循環次數」。");
					cycleTimes.focus();
					pass = false;
				}else{
					cycleMsg += "，重複" + escape(cycleTimes.value) + "次";
					var div = document.createElement("div");
					div.setAttribute("class", "grey-box");
					div.textContent = cycleMsg;
					var cancelBtn = document.createElement("button");
					cancelBtn.setAttribute("type", "button");
					cancelBtn.setAttribute("onClick", "calCycleCancel()");
					cancelBtn.setAttribute("class", "ms-auto btn-close btn-close-rounded");
					div.appendChild(cancelBtn);
					var parent = document.getElementById("divCycleMsg");
					if(parent.hasChildNodes()){
						parent.replaceChild(div, parent.firstChild);
					}else{
						parent.appendChild(div);
					}
					document.getElementById("calCycleMsg").value = cycleMsg;
					endDate.value = document.getElementById("cycleDateEnd").value;
					endTimes.value = cycleTimes.value;
					if(document.getElementById("dialogModal")){
						dialogHide2();
					}else{
						dijit.byId("eipDialog").hide();
					}
				}
			}else{
				endMode.value = "2";
				cycleMsg += "，沒有結束日期";
				var div = document.createElement("div");
				div.setAttribute("class", "grey-box");
				div.textContent = cycleMsg;
				var cancelBtn = document.createElement("button");
				cancelBtn.setAttribute("type", "button");
				cancelBtn.setAttribute("onClick", "calCycleCancel()");
				cancelBtn.setAttribute("class", "ms-auto btn-close btn-close-rounded");
				div.appendChild(cancelBtn);
				var parent = document.getElementById("divCycleMsg");
				if(parent.hasChildNodes()){
					parent.replaceChild(div, parent.firstChild);
				}else{
					parent.appendChild(div);
				}
				document.getElementById("calCycleMsg").value = cycleMsg;
				endDate.value = document.getElementById("cycleDateEnd").value;
				endTimes.value = "10";
				if(document.getElementById("dialogModal")){
					dialogHide2();
				}else{
					dijit.byId("eipDialog").hide();
				}
			}
		}
	}
    if(!document.querySelector('#circleNo')&&!document.querySelector('#circleNo').value){
		document.querySelector('#circleNo').value = 2;
	}
	return pass;
}
function calCycleCancel(){ //取消週期
	document.getElementById("calCycleMsg").value = "";
	document.getElementById("calCycleMode").value = "";
	document.getElementById("calCycleOption1").value = "";
	document.getElementById("calCycleOption2").value = "";
	document.getElementById("calCycleOption3").value = "";
	document.getElementById("calCycleOption4").value = "";
	document.getElementById("calCycleStart").value = "";
	document.getElementById("calCycleEndMode").value = "";
	document.getElementById("calCycleEndDate").value = "";
	document.getElementById("calCycleEndTimes").value = "";
	document.getElementById("divCycleMsg").removeChild(document.getElementById("divCycleMsg").firstElementChild);
	dijit.byId("eipDialog").destroyDescendants();
}
function calUploadForm(){
	if(document.getElementById("dialogModal")){
		dialogShow("fileUploadForm.do?act=calUpload", "上傳附件");
	}else{
		eipDialogPopup("fileUploadForm.do?act=calUpload", "上傳附件");
	}
}
//====顯示行程介面====
function calShow(id, rule){
	var qs= !rule ? "" : ("&calRule=" + rule);
	if(document.getElementById("dialogModal")){
		dialogShow("calShow.do?id=" + id + qs, "詳細行程");
        /**
		 *由於dialogShow不能載入JS，也沒有callback，所以在該頁設定一堆hidden，然後創建一個觀察器
		 *當觀察到DOM變化時代表載入完成，把所以hidden塞進ary再去做顯示處理
		 *最後再把原本顯示的部分移除
		*/
        const observer = new MutationObserver((mutations, obs) => {
		  const fileListAry = []
		  $('#dialogModal').find('.fileHiddenArea').each(function(){
			fileListAry.push({
				realImage: $(this).find('[name="realImages"]').eq(0).val(),
				fileImage: $(this).find('[name="fileImages"]').eq(0).val(),
				fileSize: $(this).find('[name="fileSizes"]').eq(0).val(),
				fileDn: $(this).find('[name="fileDns"]').eq(0).val(),
				realPath:$(this).find('[name="realPath"]').eq(0).val()
			})
		  })
		  showEditFile(fileListAry,'divCalFiles',false);
		  $('#dialogModal').find('.forumRule').remove();
		  observer.disconnect();
		});
		
		observer.observe(document.body, {
		  attributes: true,
          childList: true,
          subtree: true
		});
		
		// 設置超時，防止無限期等待觀察
		setTimeout(() => {
		  observer.disconnect()
		}, 5000);
	}else{
		nbgDialogPopup("calShow.do?id=" + id + qs, "<span style='font-size:11pt'>詳細行程</span>");
	}
}
//====判斷修改、刪除週期行程介面====
function calCycleCheck(id, act){
	var cno = document.getElementById("circleNo").value;
	if(cno != ""){
		if(document.getElementById("dialogModal")){
			dialogShow2("calCycleCheck.do?id=" + id + "&act=" + act, act == "delete" ? "刪除週期性行程" : "修改週期性行程", "modal-sm");
		}else{
			eipDialogPopup("calCycleCheck.do?id=" + id + "&act=" + act, "<span style='font-size:11pt'>" + act == "delete" ? "刪除週期性行程" : "修改週期性行程" + "</span>");
		}
	}else{
		if(act == "modify"){
			calEdit(id,'1')
		}else{
			calDel(id,'1');
		}
	}
}
function calCheckOption(id, act){
	if(document.getElementById("single").checked){
		if(act == "modify"){
			calEdit(id,'1');
		}else{
			calDel(id,'1');
		}
	}else{
		if(act == "modify"){
			calEdit(id,'2');
		}else{
			calDel(id,'2');
		}
	}
	if(document.getElementById("dialogModal")){
		dialogHide2();
	}else{
		eipDialogClose();
	}
}
//====修改行事曆介面====
function calEdit(id, chk){
	if(document.getElementById("dialogModal")){
		dialogShow("calEdit.do?id=" + id + "&chk=" + chk, "編輯行程");
	}else{
		nbgDialogPopup("calEdit.do?id=" + id + "&chk=" + chk, "<span style='font-size:11pt'>編輯行程</span>");
	}
}
//====不要問為什麼，總之是效仿google calendar邏輯====
function calStartProcess(date, time){
	var sDate = dojo.date.locale.format(date,{selector:"date",datePattern:"yyyy/MM/dd"});
	var sTime = dojo.date.locale.format(time,{selector:"time",timePattern:"HH:mm"});
	var calDateStart = document.getElementById("calDateStart").value;
	var calTimeStart = document.getElementById("calTimeStart").value;
	var calDateEnd = document.getElementById("calDateEnd").value;
	var calTimeEnd = document.getElementById("calTimeEnd").value;
	var dojoStart = new Date(sDate + " " + sTime);
	var calStart = new Date(calDateStart + " " + calTimeStart);
	var calEnd = new Date(calDateEnd + " " + calTimeEnd);
	if(sDate == calDateStart){
		dijit.byId("dojoETime").set("value", new Date(dojoStart.getTime() + (calEnd.getTime() - calStart.getTime())));
	}else{
		if(dijit.byId("dojoEDate")){
			if(calStart < calEnd)
				dijit.byId("dojoEDate").set("value", new Date(dojoStart.getTime() + (calEnd.getTime() - calStart.getTime())));
		}
	}
}
/*
//====寫了結果用不到，因為和calStartProcess function連用會造成介面loop====
function calEndProcess(date, time){
	var eDate = dojo.date.locale.format(date,{selector:"date",datePattern:"yyyy/MM/dd"});
	var eTime = dojo.date.locale.format(time,{selector:"time",timePattern:"HH:mm"});
	var calDateStart = document.getElementById("calDateStart").value;
	var calTimeStart = document.getElementById("calTimeStart").value;
	var calDateEnd = document.getElementById("calDateEnd").value;
	var calTimeEnd = document.getElementById("calTimeEnd").value;
	var dojoEnd = new Date(eDate + " " + eTime);
	var calStart = new Date(calDateStart + " " + calTimeStart);
	var calEnd = new Date(calDateEnd + " " + calTimeEnd);
	if(eDate == calDateEnd){
		if(dojoEnd < calStart)
			dijit.byId("dojoSTime").set("value", new Date(dojoEnd.getTime() - (calEnd.getTime() - calStart.getTime())));
	}else{
		if(dojoEnd < calStart && dijit.byId("dojoSDate"))
			dijit.byId("dojoSDate").set("value", new Date(dojoEnd.getTime() - (calEnd.getTime() - calStart.getTime())));
	}
}
*/
//====複製行事曆介面====
function calCopy(id){
	if(document.getElementById("dialogModal")){
		dialogShow("calCopy.do?id=" + id + "&chk=1", "編輯行程");
	}else{
		nbgDialogPopup("calCopy.do?id=" + id + "&chk=1", "<span style='font-size:11pt'>編輯行程</span>");
	}
}
//====被邀請人答覆====
function calInviteeReply(id, reply){
	if(reply == "1"){
		try{
			$.confirm({
				title: "",
			    content: "是否將此邀請的行程同步到自己的行事曆？",
			    buttons: {
			        是: function () {
						calInviteeReplyGo(id, reply, "1");
			        },
			        否: function () {
						calInviteeReplyGo(id, reply, "0");
			        }
			    }
			});
		}catch(err){
			if(confirm("是否將此邀請的行程同步到自己的行事曆？")){
				calInviteeReplyGo(id, reply, "1");
			}else{
				calInviteeReplyGo(id, reply, "0");
			}
		}
	}else{
		calInviteeReplyGo(id, reply, "0");
	}
}
function calInviteeReplyGo(id, reply, sync){
	dojo.xhrPost({ 
		url: "calInviteeReply.do",
		content: {id: id, reply: reply, sync: sync},
		load: function(response, ioArgs) {
			if(document.getElementById("dialogModal")){
				dijit.byId("dialogBody").refresh();
			}else{
				dijit.byId("eipDialog").refresh();
			}
			if(sync = "1" || reply == "00"){
				calRefresh();
			}
		}
	});
}
//====選擇被邀請人====
function calInviteeForm(subject){
	if(document.getElementById("dialogModal2")){
		dialogShow2("calInviteeTree.do?box=dialog", subject, "", "355px");
	}else{
		eipDialogPopup("calInviteeTree.do?box=dialog","<span style='font-size:11pt'>" + subject + "</span>");
	}
}
function calInviteeHideGroupCheckbox(){
	if(document.getElementById('divCalInvitee')){
		var list = document.getElementsByClassName("isGroup");
		for(var i = 0; i < list.length; i ++){
			list[i].parentNode.removeChild(list[i]);
			i --;
		}
	}
}
//====新增被邀請人====
function calInviteeAdd(){
	var orgCb = document.getElementsByName("orgChk");
	var shtml = "";
	for(var i=0; i<orgCb.length; i++){
		if(orgCb[i].checked){
			var dn = orgCb[i].value.escape();
			if(document.getElementById("divCalInvitee").innerHTML.indexOf(dn) < 0){
				var target = document.getElementById(dn).value.escape();
				shtml += "<button type=\"button\" id=\"divCalInvitee_" + dn + "\" onClick=\"calInviteeDel('" + dn + "')\" class=\"eipUserBtn\">" + target + "<img src=\"images/cal/clear.png\" style=\"position:absolute; top:5px; right:5px;\">";
				shtml += "<input type=\"hidden\" id=\"inviteeId_" + dn + "\" value=\"\"><input type=\"hidden\" name=\"inviteeDn\" value=\"" + dn + "\">";
				shtml += "<input type=\"hidden\" name=\"inviteeName\" value=\"" + target + "\"><input type=\"hidden\" id=\"inviteeAct_" + dn + "\" name=\"inviteeAct\" value=\"ADD\"></button>";
			}else{
				if(document.getElementById("divCalInvitee_" + dn).style.display == "none"){
					document.getElementById("divCalInvitee_" + dn).style.display = "";
					document.getElementById("inviteeAct_" + dn).value = "";
				}
			}
		}
	}
	document.getElementById("divCalInvitee").innerHTML += shtml;
	if(document.getElementById("dialogModal")){
		dialogHide2();
	}else{
		eipDialogClose();
	}
}
//====刪除被邀請人====
function calInviteeDel(dn){
	if(document.getElementById("inviteeId_" + dn).value == ""){ //剛邀請就刪的直接整個拿掉
		var domParent = document.getElementById("divCalInvitee");
		var domChild = document.getElementById("divCalInvitee_" + dn);
		domParent.removeChild(domChild);
	}else{ //已經儲存後續修改才刪除的先拿掉表面
		document.getElementById("divCalInvitee_" + dn).style.display = "none";
		document.getElementById("inviteeAct_" + dn).value = "DEL";
	}
}
//新增通知
function calAlertAppend(){
	var tempEdit = document.getElementById("calAlertEdit");
	var newAlertEdit = tempEdit.cloneNode(true);
	newAlertEdit.removeAttribute("id");
	newAlertEdit.style.display = "";
	document.getElementById("divCalAlert").appendChild(newAlertEdit);
	if(document.getElementById("divCalAlert").childNodes.length >= document.getElementById("calAlertMax").value*1){
		document.getElementById("divCalAlertAppend").style.display = "none";
	}
}
//刪除通知
function calAlertRemove(node){
	document.getElementById("divCalAlert").removeChild(node);
	if(document.getElementById("divCalAlert").childNodes.length < document.getElementById("calAlertMax").value*1){
		document.getElementById("divCalAlertAppend").style.display = "";
	}
}
//====新增修改行程====
function calSave(){
	document.getElementById("divBtn").style.display = "none";
	document.getElementById("divMsg").style.display = "";
	if(calCycleConfirm()){
		var cds = document.getElementById("calDateStart").value;
		var cts = document.getElementById("calTimeStart").value;
		var cde = document.getElementById("calDateEnd").value;
		var cte = document.getElementById("calTimeEnd").value;
		var calTitle = document.getElementById("calTitle");
		if(cds.replace(/[\s　]+/g, "") == ""){
			alert("開始時間的起始日期不可為空白");
			document.getElementById("divBtn").style.display = "";
			document.getElementById("divMsg").style.display = "none";
		}else if(cts.replace(/[\s　]+/g, "") == ""){
			alert("開始時間的起始時間不可為空白");
			document.getElementById("divBtn").style.display = "";
			document.getElementById("divMsg").style.display = "none";
		}else if(cde.replace(/[\s　]+/g, "") == ""){
			alert("開始時間的結束日期不可為空白");
			document.getElementById("divBtn").style.display = "";
			document.getElementById("divMsg").style.display = "none";
		}else if(cte.replace(/[\s　]+/g, "") == ""){
			alert("開始時間的結束時間不可為空白");
			document.getElementById("divBtn").style.display = "";
			document.getElementById("divMsg").style.display = "none";
		}else if(calTitle.value == ""){
			alert("標題欄未填");
			document.getElementById("divBtn").style.display = "";
			document.getElementById("divMsg").style.display = "none";
			calTitle.focus();
		}else{
			if(calTitle.value.length >= 255){
				alert("注意！標題字數已達到或超過255字元，超出部分將自動被截掉");
			}
			dojo.xhrPost({ 
				url: "calSave.do",
				form: "calEditForm",
				load: function(response, ioArgs) {
					if(response != null && response != ""){
						alert(response);
						document.getElementById("divBtn").style.display = "";
						document.getElementById("divMsg").style.display = "none";
					}else{
						dijit.byId("eipDialog").destroyDescendants();
						if(document.getElementById("dialogModal")){
							dialogHide();
						}else{
							nbgDialogClose();
						}
						calRefresh();
					}
				}
			});
		}
	}else{
		document.getElementById("divBtn").style.display = "";
		document.getElementById("divMsg").style.display = "none";
	}
}
//====刪除行程====
function calDel(id, chk){
	try{
		let title = ""
		if($("#dialogBody label:first~div span"))
			title=$("#dialogBody label:first~div span").text();
		removeSweetAlertShow(title).then((result)=>{
			if (result.isConfirmed){
				document.getElementById("divBtn").style.display = "none";
					document.getElementById("divMsg").style.display = "";
					dojo.xhrPost({
					url: "calDel.do",
					content: {id: id, chk: chk},
					load: function(response, ioArgs) {
						if(document.getElementById("dialogModal")){
							dialogHide();
						}else{
							nbgDialogClose();
						}
						calRefresh();
					}
				});
			}
			
		})} catch(err){
			if(confirm("是否刪除？")){
				document.getElementById("divBtn").style.display = "none";
				document.getElementById("divMsg").style.display = "";
				dojo.xhrPost({ 
					url: "calDel.do",
					content: {id: id, chk: chk},
					load: function(response, ioArgs) {
						nbgDialogClose();
						calRefresh();
					}
				});
			}
		}
		/*$.confirm({
			title: "",
		    content: "是否刪除？",
		    buttons: {
		        是: function () {
					document.getElementById("divBtn").style.display = "none";
					document.getElementById("divMsg").style.display = "";
					dojo.xhrPost({
						url: "calDel.do",
						content: {id: id, chk: chk},
						load: function(response, ioArgs) {
							if(document.getElementById("dialogModal")){
								dialogHide();
							}else{
								nbgDialogClose();
							}
							calRefresh();
						}
					});
		        },
		        否: function () {
	
		        }
		    }
		});
	}catch(err){
		if(confirm("是否刪除？")){
			document.getElementById("divBtn").style.display = "none";
			document.getElementById("divMsg").style.display = "";
			dojo.xhrPost({ 
				url: "calDel.do",
				content: {id: id, chk: chk},
				load: function(response, ioArgs) {
					nbgDialogClose();
					calRefresh();
				}
			});
		}*/
}
//====行事曆重整====
function calRefresh(){
	if(dijit.byId("remind"))
		dijit.byId("remind").refresh();
	if(document.getElementById("calMode")){
		calModeRefresh(document.getElementById("calDate").value);
	}else{
		if(dijit.byId("div_calendarContent")){
			dijit.byId("div_calendarContent").refresh();
			if(dijit.byId("divCalCount"))
				dijit.byId("divCalCount").refresh();
		}else if(dijit.byId('calendar_contentPane')){
			dijit.byId('calendar_contentPane').refresh();
			if(dijit.byId("divCalCount"))
				dijit.byId("divCalCount").refresh();
		}else{
			frameStandTemp = document.getElementById("frameStandcalendar");
			if(frameStandTemp) frameStandTemp.src = "calBox.do";
		}
	}
}
//====「使用權限」存檔======
function calAciSave(calDn){
	dojo.xhrPost({ 
		url: "calAciSave.do",
		form: "calShareForm",
		content: {calDn: calDn},
		load: function(response, ioArgs) {
			if(response != null && response != ""){
				alert(response);
			}
		}
	});
}