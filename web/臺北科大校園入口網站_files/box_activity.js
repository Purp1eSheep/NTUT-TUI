function activitySetting(){
	dojoAjaxHref("activitySetting.do");
}
function activityTypeEdit(id){
	eipDialogPopup("activityTypeEdit.do?id="+id, "<span style='font-size:11pt'>設定活動類別</span>");
}
function activityTypeSave(id){
	if(xssActackCheck(document.getElementById("typeName").value)){
		alert("請勿使用script、onClick及iFrame等標籤於HTML語法");
	}else{
		dojo.xhrPost({ 
			url: "activityTypeSave.do",
			content: {id: id},
			form: "activityTypeEditForm",
			load: function(response, ioArgs) {
				eipDialogClose();
				activitySetting();
			}
		});
	}
}
function activityTypeDel(id){
	if(confirm("確定要刪除類別？")){
		dojo.xhrPost({ 
			url: "activityTypeDel.do",
			content: {id: id},
			load: function(response, ioArgs) {
				activitySetting();
			}
		});
	}
}
function activityMealEdit(id){
	eipDialogPopup("activityMealEdit.do?id="+id, "<span style='font-size:11pt'>設定活動餐點</span>");
}
function activityMealSave(id){
	if(xssActackCheck(document.getElementById("mealName").value)){
		alert("請勿使用script、onClick及iFrame等標籤於HTML語法");
	}else{
		dojo.xhrPost({ 
			url: "activityMealSave.do",
			content: {id: id},
			form: "activityMealEditForm",
			load: function(response, ioArgs) {
				eipDialogClose();
				activitySetting();
			}
		});
	}
}
function activityMealDel(id){
	if(confirm("確定要刪除？")){
		dojo.xhrPost({ 
			url: "activityMealDel.do",
			content: {id: id},
			load: function(response, ioArgs) {
				activitySetting();
			}
		});
	}
}
function activityInit(){
	dojoAjaxHref("activityInit.do");
}
function advancedSearchOpen(){
	document.getElementById("advancedSearch").value = "1";
	document.getElementById("divAdvancedSearch").style.display = "inline";
	document.getElementById("advancedSearchOpen").style.display = "none";
}
function advancedSearchShut(){
	document.getElementById("advancedSearch").value = "0";
	document.getElementById("divAdvancedSearch").style.display = "none";
	document.getElementById("advancedSearchOpen").style.display = "";
	activityList();
}
function activityList(){
	dijit.byId("divActivityList").setHref("activityList.do?"+dojo.formToQuery("activityInitForm"));
}
function activityEdit(id){
	nbgDialogPopup("activityEdit.do?id="+id, "<span style='font-size:11pt'>編輯活動報名表</span>");
}
function activityDateProcess1(){
	var activityBegin = new Date(document.getElementById("activityBeginDate").value + " " + document.getElementById("activityBeginTime").value);
	var activityClose = new Date(document.getElementById("activityCloseDate").value + " " + document.getElementById("activityCloseTime").value);
	if(activityBegin >= activityClose){
		dijit.byId("dojoEDate").set("displayedValue", dijit.byId("dojoSDate").displayedValue);
		dijit.byId("dojoETime").set("displayedValue", dijit.byId("dojoSTime").displayedValue);
	}
	activityDateProcess4();
}
function activityDateProcess2(){
	var activityBegin = new Date(document.getElementById("activityBeginDate").value + " " + document.getElementById("activityBeginTime").value);
	var activityClose = new Date(document.getElementById("activityCloseDate").value + " " + document.getElementById("activityCloseTime").value);
	if(activityClose < activityBegin){
		dijit.byId("dojoSDate").set("displayedValue", dijit.byId("dojoEDate").displayedValue);
		dijit.byId("dojoSTime").set("displayedValue", dijit.byId("dojoETime").displayedValue);
		activityDateProcess4();
	}
}
function activityDateProcess3(){
	var activityBegin = new Date(document.getElementById("activityBeginDate").value + " " + document.getElementById("activityBeginTime").value);
	var registerBegin = new Date(document.getElementById("registerBeginDate").value + " " + document.getElementById("registerBeginTime").value);
	var registerClose = new Date(document.getElementById("registerCloseDate").value + " " + document.getElementById("registerCloseTime").value);
	if(registerBegin > activityBegin){
		registerBegin = new Date(activityBegin.getTime() - 86400000);
		dijit.byId("dojoSDateRegister").set("value", registerBegin);
		//alert("提醒您！報名日期不可大於活動起始日期");
	}
	if(registerClose < registerBegin){
		dijit.byId("dojoEDateRegister").set("value", registerBegin);
	}
}
function activityDateProcess4(){
	var activityBegin = new Date(document.getElementById("activityBeginDate").value + " " + document.getElementById("activityBeginTime").value);
	var registerBegin = new Date(document.getElementById("registerBeginDate").value + " " + document.getElementById("registerBeginTime").value);
	var registerClose = new Date(document.getElementById("registerCloseDate").value + " " + document.getElementById("registerCloseTime").value);
	if(registerClose > activityBegin){
		registerClose = new Date(activityBegin.getTime() - 86400000);
		dijit.byId("dojoEDateRegister").set("value", registerClose);
		//alert("提醒您！報名日期不可大於活動起始日期");
	}
	if(registerClose < registerBegin){
		dijit.byId("dojoSDateRegister").set("value", registerClose);
	}
}
function activityUndertaker(type, name, dn){
	if(type == "PERSON"){
		document.getElementById("activityUndertakerDn").value = dn;
		document.getElementById("activityUndertakerName").value = name;
		eipDialogClose();
	}else{ //====點選非人=====
		alert("請選擇「人員」為「新擁有者」");
	}
}
function activityTargetAdd(){
	var orgCb = document.getElementsByName("orgChk");
	var target = "";
	var shtml = "";
	for(var i=0; i<orgCb.length; i++){
		if(orgCb[i].checked){
			target = document.getElementById(orgCb[i].value).value;
			shtml += "<span id=\"spanTarget_" + orgCb[i].value + "\" style=\"margin-left:10px; white-space:nowrap\"><a href=\"javascript:void(0)\" onClick=\"activityTargetDel('" + orgCb[i].value + "')\" style=\"background:url('images/delete.gif') no-repeat 100% 3px;\" title=\"刪除\">" + target + "　</a>";
			shtml += "<input type=\"hidden\" name=\"activityTargetDn\" value=\"" + orgCb[i].value + "\"><input type=\"hidden\" name=\"activityTargetName\" value=\"" + target + "\"></span>";
		}
	}
	document.getElementById("divActivityTarget").innerHTML += shtml;
	eipDialogClose();
}
function activityTargetDel(dn){
	var domParent = document.getElementById("divActivityTarget");
	var domChild = document.getElementById("spanTarget_" + dn);
	domParent.removeChild(domChild);
}
function activitySave(next){
	var theForm = document.getElementById("activityEditForm");
	theForm.activityContent.value = document.getElementById("wysiwygactivityContent").contentWindow.document.body.innerHTML;
	if(theForm.activityName.value == ""){
		alert("請輸入「活動標題」。");
	}else if(theForm.activityContent.value == ""){
		alert("請輸入「活動內容」。");
	}else if(xssActackCheck(theForm.activityContent.value)){
		alert("請避免於活動內容使用script、onClick及iFrame等標籤於HTML語法");
	}else if(theForm.registerBeginDate.value == "" || theForm.registerBeginTime.value == ""){
		alert("報名起始日期/時間不能為空白。");
	}else if(theForm.registerCloseDate.value == "" || theForm.registerCloseTime.value == ""){
		alert("報名結束日期/時間不能為空白。");
	}else{
		dojo.xhrPost({ 
			url: "activitySave.do",
			form: "activityEditForm",
			load: function(response, ioArgs) {
				if(isNaN(response)){
					alert(response);
				}else{
					nbgDialogClose();
					if(next == 0){
						alert("成功");
						dijit.byId("divActivityList").refresh();
					}else{
						activityEditAdv(response);
					}
				}
			}
		});
	}
}
function activityEditAdv(id){
	dojoAjaxHref("activityEditAdv.do?id=" + id, "divActivityList");
}
function activityPublish(id, publish){
	if((publish == 1 && confirm("活動一經發布，若場次經使用者報名即無法再做修改，確定要發布？")) || (publish == 0 && confirm("已報名使用者可能會沒注意到取消的訊息，確定要取消發布？"))){
		dojo.xhrPost({ 
			url: "activitySave.do",
			content: {activityId: id, activityPublish: publish},
			load: function(response, ioArgs) {
				if(response == ""){
					alert("成功");
					nbgDialogClose();
					dijit.byId("divActivityList").refresh();
				}else{
					alert(response);
				}
			}
		});
	}
}
function activityRoundEdit(id, activityId){
	eipDialogPopup("activityRoundEdit.do?id="+id+"&activityId="+activityId, "<span style='font-size:11pt'>場次設定</span>");
}
function activityRoundCopy(id, activityId){
	eipDialogPopup("activityRoundEdit.do?id="+id+"&activityId="+activityId+"&copy=", "<span style='font-size:11pt'>場次設定</span>");
}
function activityRoundSave(id){activityRoundEditForm
	var theForm = document.getElementById("activityRoundEditForm");
	if(theForm.textValue.checked == true && theForm.activityPlace.value.replace(/[\s　]+/g, "") == ""){
		alert("請輸入「地點」。");
	}else if(theForm.activityBeginDate.value == "" || theForm.activityBeginTime.value == ""){
		alert("活動開始日期/時間不能為空白。");
	}else if(theForm.activityCloseDate.value == "" || theForm.activityCloseTime.value == ""){
		alert("活動結束日期/時間不能為空白。");
	}else if(theForm.registerMax.value != "" && isNaN(theForm.registerMax.value)){
		alert("「人數上限」請輸入數字。");
	}else{
		dojo.xhrPost({ 
			url: "activityRoundSave.do",
			form: "activityRoundEditForm",
			content: {id: id},
			load: function(response, ioArgs) {
				if(response == null || response == ""){
					eipDialogClose();
					dijit.byId("divRoundDisplay").refresh();
				}else{
					alert(response);
				}
			}
		});
	}
}
function activityRoundDel(id){
	if(confirm("刪除場次會一併刪除已報名資訊，確定要刪除？")){
		dojo.xhrPost({ 
			url: "activityRoundDel.do",
			content: {id: id},
			load: function(response, ioArgs) {
				dijit.byId("divRoundDisplay").refresh();
			}
		});
	}
}
function activityDel(id){
	if(confirm("刪除活動會一併刪除已報名資訊，確定要刪除？")){
		dojo.xhrPost({ 
			url: "activityDel.do",
			content: {id: id},
			load: function(response, ioArgs) {
				dijit.byId("divActivityList").refresh();
			}
		});
	}
}
function activityShow(id){
	nbgDialogPopup("activityShow.do?id="+id, "<span style='font-size:11pt'>檢視活動詳情</span>");
}
function activityResult(id){
	nbgDialogPopup("activityResult.do?id="+id, "<span style='font-size:11pt'>檢視報名結果</span>");
}
function activityNotifyEdit(id){
	nbgDialogPopup("activityNotifyEdit.do?id="+id, "<span style='font-size:11pt'>報名者通知內容編輯</span>");
}
function activityNotify(id){
	if(confirm("信件寄出即無法變更內容，確定要寄出？")){
		var theForm = document.getElementById("activityNotifyForm");
		theForm.notifyContent.value = document.getElementById("wysiwygnotifyContent").contentWindow.document.body.innerHTML;
		dojo.xhrPost({ 
			url: "activityNotify.do",
			content: {activityId: id},
			form: "activityNotifyForm",
			load: function(response, ioArgs) {
				nbgDialogClose();
				alert(response);
			}
		});
	}
}
function activityOwnerForm(id){
	document.getElementById("activityId").value = id;
	eipDialogPopup("activityOwnerTree.do", "選擇擁有者");
}
function activityOwnerSave(type, name, dn){
	if(type == "PERSON"){
		if(confirm("確定要變更擁有者為「" + name + "」？")){
			dojo.xhrPost({ 
				url: "activityOwnerSave.do",
				content: {id: document.getElementById("activityId").value, name: name, dn: dn},
				load: function(response, ioArgs) {
					alert(response);
					eipDialogClose();
					dijit.byId("divActivityList").refresh();
				}
			});
		}
	}else{ //====點選非人=====
		alert("請選擇「人員」為「新擁有者」");
	}
}
function activityRegisterSave(roundId){
	var fieldOuArray = document.getElementsByName("fieldOu");
	var fieldNameArray = document.getElementsByName("fieldName");
	var fieldTypeArray = document.getElementsByName("fieldType");
	var fieldRequireArray = document.getElementsByName("fieldRequire");
	var fieldSortArray = document.getElementsByName("fieldSort");
	var bPass = true;
	for(var i = 0; i < fieldOuArray.length; i ++){
		var x = document.createElement("INPUT");
	    x.setAttribute("type", "hidden");
	    x.setAttribute("name", "ans" + fieldSortArray[i].value);
		if(document.getElementById("divEnabled_" + fieldOuArray[i].value) && document.getElementById("divEnabled_" + fieldOuArray[i].value).style.display == "none"){
			x.setAttribute("value", "");
		}else{
			if(fieldTypeArray[i].value == "1" || fieldTypeArray[i].value == "2"){
				//====若是text或textarea========
				if(fieldRequireArray[i].value == "1" && document.getElementById(fieldOuArray[i].value).value == ""){
					alert("請輸入「"+fieldNameArray[i].value+"」。");
					bPass = false;
					break;
				}else{
					x.setAttribute("value", document.getElementById(fieldOuArray[i].value).value.replace(/,/g, "，"));
				}
			}else if(fieldTypeArray[i].value == "3"){
				//====若是radio========
				var theRadios = document.getElementsByName(fieldOuArray[i].value);
				var theRadioValue = "";
				for(j=0;j<theRadios.length;j++){
					if(theRadios[j].checked){
						if(theRadios[j].value.indexOf("~~OTHER") != 0){
							//====一般選項========
							theRadioValue = theRadios[j].value;
						}else if(theRadios[j].value == "~~OTHER"){
							//====標準[其他]選項========
							var theOtherText = document.getElementById(fieldOuArray[i].value+"_other");
							theRadioValue = "其他：" + theOtherText.value.replace(/,/g, "，");
						}else{
							//====非標準[其他]選項========
							var theOtherText = document.getElementById(fieldOuArray[i].value+"_other");
							theRadioValue = theRadios[j].value.substring(7) + theOtherText.value.replace(/,/g, "，");
						}
					}
				}
				if(fieldRequireArray[i].value == "1" && theRadioValue == ""){
					alert("請輸入「"+fieldNameArray[i].value+"」。");
					bPass = false;
					break;
				}else{
					x.setAttribute("value", theRadioValue);
				}
			}else if(fieldTypeArray[i].value == "4"){
				//====若是checkbox========
				var theCheckboxs = document.getElementsByName(fieldOuArray[i].value);
				var theCheckboxValue = "";
				for(j=0;j<theCheckboxs.length;j++){
					if(theCheckboxs[j].checked){
						if(theCheckboxs[j].value.indexOf("~~OTHER") != 0){
							//====一般選項========
							theCheckboxValue += theCheckboxs[j].value + ",";
						}else if(theCheckboxs[j].value == "~~OTHER"){
							//====標準[其他]選項========
							var theOtherText = document.getElementById(fieldOuArray[i].value+"_other");
							theCheckboxValue += "其他：" + theOtherText.value.replace(/,/g, "，");
						}else{
							//====非標準[其他]選項========
							var theOtherText = document.getElementById(fieldOuArray[i].value+"_other");
							theCheckboxValue = theCheckboxs[j].value.substring(7) + theOtherText.value.replace(/,/g, "，");
						}
					}
				}
				if(fieldRequireArray[i].value == "1" && theCheckboxValue == ""){
					alert("請輸入「"+fieldNameArray[i].value+"」。");
					bPass = false;
					break;
				}else{
					x.setAttribute("value", theCheckboxValue);
				}
			}else if(fieldTypeArray[i].value == "5"){
				//====若是select========
				var theFieldValue = document.getElementById(fieldOuArray[i].value).value;
				if(theFieldValue == "~~OTHER"){
					theFieldValue = "其他";
				}else if(theFieldValue.indexOf("~~OTHER") == 0){
					theFieldValue = theFieldValue.substring(7,theFieldValue.length);
				}
				x.setAttribute("value", theFieldValue);
			}else if(fieldTypeArray[i].value == "6"){
				if(document.getElementById(fieldOuArray[i].value)){
					x.setAttribute("value", document.getElementById(fieldOuArray[i].value).value);
	    		}else{
					var theRadios = document.getElementsByName(fieldOuArray[i].value);
					var theRadioValue = "";
					for(j=0; j<theRadios.length; j++){
						if(theRadios[j].checked)
							theRadioValue = theRadios[j].value;
					}
					x.setAttribute("value", theRadioValue);
				}
			}
		}
		document.getElementById("activityShowForm").appendChild(x);
	}
	if(bPass){
		dojo.xhrPost({ 
			url: "activityRegisterSave.do",
			form: "activityShowForm",
			content: {roundId: roundId},
			load: function(response, ioArgs) {
				alert(response);
				dijit.byId("nbgDialog").refresh();
				dijit.byId("divActivityList").refresh();
			}
		});
	}
}
function activityRegisterDel(roundId, userId){
	if(confirm("確定要取消報名？")){
		dojo.xhrPost({ 
			url: "activityRegisterDel.do",
			content: {roundId: roundId, userId: userId},
			load: function(response, ioArgs) {
				alert(response);
				dijit.byId("nbgDialog").refresh();
				dijit.byId("divActivityList").refresh();
			}
		});
	}
}
function activityRegisterExport(id){
	window.open("activityRegisterExport.do?id="+id);
}
//====新增題目表單===========
function activityRequestEdit(field_dn, act){
	var theFieldSort = parseInt(document.getElementById("fieldSort").value) + 1;
	var activityDn = document.getElementById("activityDn").value;
	if(theFieldSort == 100 && field_dn == ''){
		alert("抱歉！題數不得超過上限100。");
	}else{
		nbgDialogPopup("activityRequestEdit.do?fieldDn="+field_dn+"&fieldSort="+theFieldSort+"&act="+act+"&questionaryDn="+activityDn, "編輯題目");
	}
}
//=====新增題目==========
function activityRequestSave(next){
	var bPass = true;
	var theQuesDn = document.getElementById("activityDn").value;
	var theFieldSort = document.getElementById("fieldSort").value;
	var theFieldName = document.getElementById("fieldName").value;
	
	if(document.getElementById("wysiwygfieldName")){ //====判斷是否有HTML編輯=====
		theFieldName = document.getElementById("wysiwygfieldName").contentWindow.document.body.innerHTML;
	}
	
	theFieldName = theFieldName.replace(/\%/g, "％");

	if(theFieldName == ""){
		bPass = false;
		alert("請輸入「題目」。");
	}else{
		if(document.getElementById("fieldType3").checked || document.getElementById("fieldType4").checked || document.getElementById("fieldType5").checked){
			var thePreview = document.getElementsByName("answerPreview");
			if(thePreview.length == 0){
				bPass = false;
				alert("請輸入「選項」。");
			}
			var number = document.getElementById("votes").value;
			if(document.getElementById("fieldType4").checked && document.getElementById("votesLimit").checked && (isNaN(number) || number < 1 || number.replace(/[\s　]+/g, "") == "")){
				bPass = false;
				alert("勾選數請輸入大於0的「數字」。");
			}
		}
	}
	if(bPass){
		document.getElementById("buttonQuesFieldAdd").disabled = true;
		document.getElementById("buttonQuesFieldAdd").value = "新增中...";
		document.getElementById("btnQuesNextAdd").disabled = true;
		dojo.xhrPost({ 
			url: "questionaryFieldAdd.do",
			form: "activityRequestEditForm",
			content: {questionaryDn: theQuesDn, fieldSort: theFieldSort, fieldName: theFieldName},
			load: function(response, ioArgs) {
				dijit.byId("divRequestDisplay").refresh();
				if(next == 1){
					setTimeout("activityRequestEdit('','')", 200);
				} else {
					nbgDialogClose();
				}
			}
		});
	}
}
//=====刪除題目==========
function activityRequestDel(field_dn){
	if(confirm("確定刪除此題目？")){
		dojo.xhrPost({ 
			url: "questionaryFieldDel.do",
			content: {fieldDn: field_dn},
			load: function(response, ioArgs) {
				dijit.byId("divRequestDisplay").refresh();
			}
		});
	}
}
//=====搬移題目==========
function activityRequestMove(field_dn, direct){
	dojo.xhrPost({ 
		url: "questionaryFieldMove.do",
		content: {fieldDn: field_dn, direct: direct},
		load: function(response, ioArgs) {
			dijit.byId("divRequestDisplay").refresh();
		}
	});
}
function xssActackCheck(source){
	return source.toUpperCase().indexOf("<SCRIPT") > 0 || source.toUpperCase().indexOf("ONCLICK") > 0 || source.toUpperCase().indexOf("<IFRAME") > 0;
}