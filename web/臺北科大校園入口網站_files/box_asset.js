//====資產管理 新版======
function assetInit(){
	var kind = document.getElementById("assetTypeSubList") ? document.getElementById("assetTypeSubList").value : "";
	dojoAjaxHref("assetInit.do?kind="+kind);
}
function assetMgr2(){
	var kind = document.getElementById("assetTypeSubList") ? document.getElementById("assetTypeSubList").value : "";
	dojoAjaxHref("assetMgr.do?kind="+kind);
}
//====資產預約 新版======
function assetBookingInit(){
	var kind = document.getElementById("assetTypeSubList") ? document.getElementById("assetTypeSubList").value : "";
	dojoAjaxHref("assetBookingInit.do?kind="+kind);
}
function assetBookingIndex(){
	var kind = document.getElementById("assetTypeSubList") ? document.getElementById("assetTypeSubList").value : "";
	dojoAjaxHref("assetBookingIndex.do?kind="+kind);
}
function assetBookingAudit(){
	dojoAjaxHref("assetBookingAudit.do?pageNo=1");
}
function assetBookingAuditList(){
	dijit.byId("floatingBoxParentContainer").setHref("assetBookingAudit.do?"+dojo.formToQuery("bookingAuditStatusForm")+"&pageNo=1");
}
function assetBookingAuditPage(pageNo){
	dijit.byId("floatingBoxParentContainer").setHref("assetBookingAudit.do?"+dojo.formToQuery("bookingAuditStatusForm")+"&pageNo="+pageNo);
}
function assetBookingAuditSave(){
	dojo.xhrPost ({
		url: "assetBookingAuditSave.do",
		form: "assetBookingAuditForm",
		load: function(response, ioArgs) {
			nbgDialogClose();
			dijit.byId("floatingBoxParentContainer").refresh();
		}
	});
}
function assetBlacklistSwitch(){
	if(document.getElementById("blacklistLog").checked){
		document.getElementById("trBlacklist").style.display = "";
	}else{
		document.getElementById("trBlacklist").style.display = "none";
	}
}
function assetBookingModeWeek(date){
	document.getElementById("assetDate").value = date;
	dijit.byId("floatingBoxParentContainer").set("href", "assetBookingModeWeek.do?"+dojo.formToQuery("assetForm"));
}
function assetBookingModeClass(date){
	document.getElementById("assetDate").value = date;
	dijit.byId("floatingBoxParentContainer").set("href", "assetBookingModeClass.do?"+dojo.formToQuery("assetForm"));
}
function assetBookingModeMonth(date){
	document.getElementById("assetDate").value = date;
	dijit.byId("floatingBoxParentContainer").set("href", "assetBookingModeMonth.do?"+dojo.formToQuery("assetForm"));
}
function assetBookingForm(id, date, sTime, eTime){
	var aid = document.getElementById("assetId").value;
	var type = document.getElementById("assetType").value;
	assetBookingFormPop(id, aid, type, date, sTime, eTime);
}
function assetBookingFormPop(id, aid, type, date, sTime, eTime){
	nbgDialogPopup("assetBookingForm.do?id="+id+"&aid="+aid+"&type="+type+"&date="+date+"&sTime="+sTime+"&eTime="+eTime, "會議室暨設備預約 填寫");
	document.getElementById("assetId").value = aid;
	document.getElementById("assetType").value = type;
	destroyDojoObject("divCycleForm");
}
function assetBookingForm2(id, date, sTime, eTime){
	var aid = document.getElementById("assetId").value;
	var type = document.getElementById("assetType").value;
	assetBookingForm2Pop(id, aid, type, date, sTime, eTime);
}
function assetBookingForm2Pop(id, aid, type, date, sTime, eTime){
	nbgDialogPopup("assetBookingForm2.do?id="+id+"&aid="+aid+"&type="+type+"&date="+date+"&sTime="+sTime+"&eTime="+eTime, "會議室暨設備預約 填寫");
	document.getElementById("assetId").value = aid;
	document.getElementById("assetType").value = type;
	destroyDojoObject("divCycleForm");
}
function assetBookingCycle(cType, cNo, timeLimit){
	destroyDojoObject("cycleDateEnd");
	var theBtn = document.getElementById("btnCycle");
	var theDiv = document.getElementById("divCycleForm");
	if(theBtn.value == document.getElementById("btnCycleValue1").value && cType == ''){
		cType = '0';
	}
	if(cType != ''){
		dijit.byId("divCycleForm").set("href", "assetBookingCycle.do?circleNo="+cNo+"&cycleType="+cType+"&timeLimit="+timeLimit);
		theBtn.value = document.getElementById("btnCycleValue2").value;
	}else{
		theDiv.innerHTML = "";
		theBtn.value = document.getElementById("btnCycleValue1").value;
	}
}
function checkTimeLimit(date){
	var pass = true;
	var limit = document.getElementById("assetLimit").value;
	if(limit != '0' && limit != ''){
		var dateTime = document.getElementById("nowDate").value.split(" ");
		var nowDate = dateTime[0].split("/");
		var now = new Date(nowDate[0], nowDate[1]-1, nowDate[2]);
		var str = date.split("/");
		var chk = new Date(str[0], str[1]-1, str[2]);
		if((chk.getTime() - now.getTime()) / 86400000 > limit*1){
			pass = false;
		}
	}
	return pass;
}
//====判斷修改、刪除週期行程介面====
function assetBookingCycleCheck(id, act, mode){
	var cno = document.getElementById("circleNo").value;
	if(cno != ""){
		eipDialogPopup("assetBookingCycleCheck.do?id="+id+"&act="+act+"&mode="+mode, document.getElementById("booking"+act+"Title").value);
	}else{
		if(act == 'Mdy'){
			assetBookingMdy(id, '1', mode);
		}else{
			assetBookingDel(id, '1', mode);
		}
	}
}
function assetBookingCheckOption(id, act, mode){
	var chk= "2", o;
	if((o= document.getElementById("single")) && o.checked) chk= "1";
	else if((o= document.getElementById("circle")) && o.checked) chk= "2";
	else if((o= document.getElementById("circle-future")) && o.checked) chk= "3";
	
	if(act == 'Mdy'){
		assetBookingMdy(id, chk, mode);
	}else{
		assetBookingDel(id, chk, mode);
	}
	
	eipDialogClose();
}
function assetBookingMdy(id, chk, mode){
	var pass = true;
	//====判斷週期性======
	var modeValue = "";
	var opt1Value = "";
	var opt2Value = "";
	var opt3Value = "";
	var opt4Value = "";
	var cycleEndModeValue = "";
	var cycleEndValue = "";
	var cycleTimesValue = "";
	if(document.getElementById("cycleType")){
		var theMode = document.getElementsByName("cycleMode");
		var theOpt1 = document.getElementsByName("cycleOption1");
		var theOpt2 = document.getElementsByName("cycleOption2");
		var theOpt3 = document.getElementsByName("cycleOption3");
		var theOpt4 = document.getElementsByName("cycleOption4");
		if(theMode[0].checked){ //======每日======
			if(theOpt1[0].checked){
				if(isNaN(theOpt2[0].value) || theOpt2[0].value < 0){
					alert("「天數」請填寫正數字！");
					theOpt2[0].focus();
					pass = false;
				}else{
					modeValue = "0";
					opt1Value = "0";
					opt2Value = theOpt2[0].value;
					opt3Value = "";
					opt4Value = "";
				}
			}else{
				modeValue = "0";
				opt1Value = "1";
				opt2Value = "";
				opt3Value = "";
				opt4Value = "";
			}
		}else if(theMode[1].checked){ //======每週======
			//===檢查週數是否數字======
			if(isNaN(theOpt1[0].value) || theOpt1[0].value < 0){
				alert("「週數」請輸入正整數。");
				thisform.theOpt1[0].focus();
				pass = false;
			}else{
				sTemp = "";
				for(i=0;i<theOpt2.length;i++){
					if(theOpt2[i].checked){
						sTemp+=theOpt2[i].value+",";
					}
				}
				if(sTemp == ""){
					alert("請勾選星期幾。");
					pass = false;
				}else{
					modeValue = "1";
					opt1Value = theOpt1[0].value;
					opt2Value = sTemp;
					opt3Value = "";
					opt4Value = "";
				}
			}
		}else if(theMode[2].checked){ //======每月======
			if(theOpt1[0].checked){
				modeValue = "2";
				opt1Value = "0";
				opt2Value = theOpt2[0].value;
				opt3Value = theOpt3[0].value;
				opt4Value = "";
			}else{
				modeValue = "2";
				opt1Value = "1";
				opt2Value = theOpt2[1].value;
				opt3Value = theOpt3[1].value;
				opt4Value = theOpt4[0].value;
			}
		}else if(theMode[3].checked){ //======每年======
			if(theOpt1[0].checked){
				modeValue = "3";
				opt1Value = "0";
				opt2Value = theOpt2[0].value;
				opt3Value = theOpt3[0].value;
				opt4Value = "";
			}else if(theOpt1[1].checked){
				modeValue = "3";
				opt1Value = "1";
				opt2Value = theOpt2[1].value;
				opt3Value = theOpt3[1].value;
				opt4Value = theOpt4[0].value;
			}
		}
		if(pass){
			//====判斷循環週期======
			var theCycleStart = document.getElementById("bookingDate");
			var theCycleEndMode = document.getElementsByName("cycleEndMode");
			var theCycleEnd = document.getElementById("cycleDateEnd");
			var theCycleTimes = document.getElementById("cycleTimes");
			if(theCycleEndMode[0].checked){
				if(theCycleEnd.value == "" || theCycleEnd.value.length != 10){
					alert("「結束日期」錯誤，請重新輸入。");
					theCycleEnd.focus();
					pass = false;
				}else if(theCycleEnd.value<theCycleStart.value){
					alert("起始日期不應該大於結束日期。");
					theCycleEnd.focus();
					pass = false;
				}else{
					cycleEndModeValue = "0";
					cycleEndValue = theCycleEnd.value;
				}
			}else if(theCycleEndMode[1].checked){
				if(theCycleTimes.value == ""){
					alert("請輸入「反覆次數」。");
					theCycleTimes.focus();
					pass = false;
				}else{
					cycleEndModeValue = "1";
					cycleTimesValue = theCycleTimes.value;
				}
			}
		}
	}
	if(pass && document.getElementById("bookingCause").value.replace(/[\s　]+/g, "") == ''){
		alert("預約事由不可為空白！");
		pass = false;
	}
	if(pass && document.getElementById("userPhone").value.replace(/[\s　]+/g, "") == ''){
		if(confirm("「聯絡電話」欄位空白！\n若管理員有任何異動將無法與您聯繫。\n是否確定繼續？")){
			//===確定===
		}else{
			//===取消===
			pass = false;
		}
	}
	if(pass && document.getElementById("userPhone")){
		var searchRegExp = /#/g;
		var replaceWith = '＃';
		var result = document.getElementById("userPhone").value.replace(searchRegExp, replaceWith);
		document.getElementById("userPhone").value = result;
	}
	if(pass){
		if(document.getElementById("timeStart") == null && document.getElementById("timeEnd") == null){
			//===課表模式===
			dojo.xhrPost({ 
				url: "assetBookingMdy.do",
				form: "assetBookingValueForm",
				content: {id: id, cycleMode: modeValue, cycleOption1: opt1Value, cycleOption2: opt2Value, cycleOption3: opt3Value, cycleOption4: opt4Value,
				 		 cycleEndMode: cycleEndModeValue, cycleEnd: cycleEndValue, cycleTimes: cycleTimesValue, chk: chk},
				load: function(response, ioArgs) {
				 	var param = response.split(";");
					alert(param[1]);
					if(param[0] == 0){
						if(document.getElementById("div_flowContent")){
							dijit.byId("div_flowContent").refresh();
						}else{
							assetBookingRefresh(mode);
						}
					}
				}
			});
		}else{
			//===一般模式===
			var timeS = document.getElementById("timeStart").value.replace(":","");
			var timeE = document.getElementById("timeEnd").value.replace(":","");
			if(timeE == "0000") timeE = "2400";
			var tsh = document.getElementById("timeStartH").value;
			var tsm = document.getElementById("timeStartM").value;
			var teh = document.getElementById("timeEndH").value;
			var tem = document.getElementById("timeEndM").value;
			var chk1 = ((tsh*6)+(tsm/10))*10;
			if((teh+tem) == "0000") teh = 24;
			var chk2 = ((teh*6)+(tem/10))*10;
			var sTime = tsh+":"+tsm;
			var eTime = teh+":"+tem;

			if(timeS>(tsh+tsm) || timeE<(teh+tem)){
				alert("預約登記的時段超出了可預約時段！");
			}else if(chk2-chk1 < 30){
				alert("預約登記的時段至少要半小時以上！");
			}else{
				dojo.xhrPost({ 
					url: "assetBookingMdy.do",
					form: "assetBookingValueForm",
					content: {id: id, sTime: sTime, eTime: eTime, cycleMode: modeValue,
							 cycleOption1: opt1Value, cycleOption2: opt2Value, cycleOption3: opt3Value, cycleOption4: opt4Value,
					 		 cycleEndMode: cycleEndModeValue, cycleEnd: cycleEndValue, cycleTimes: cycleTimesValue, chk: chk},
					load: function(response, ioArgs) {
					 	var param = response.split(";");
						alert(param[1]);
						if(param[0] == 0){
							if(document.getElementById("div_flowContent")){
								// 2017/10/19 桃園首頁客製
								dijit.byId("div_flowContent").refresh();
							}else{
								assetBookingRefresh(mode);
							}
						}
					}
				});
			}
		}
	}
}
function assetBookingDel(id, chk, mode){
	if(confirm("確定要刪除此筆預約資料？")){
		dojo.xhrPost({ 
			url: "assetBookingDel.do",
			form: "assetBookingValueForm",
			content: {id: id, chk: chk},
			load: function(response, ioArgs) {
				if(response != null && response != ""){
					alert(response);
				}
				assetBookingRefresh(mode);
			}
		});
	} 
}
function assetBookingRefresh(mode){
	if(document.getElementById("bookingAuditStatusForm")){
		dijit.byId("floatingBoxParentContainer").set("href", "assetBookingAudit.do?" + dojo.formToQuery("bookingAuditStatusForm") + "&pageNo=" + document.getElementById('nowPage').value);
	}else if(document.getElementById("queryResult")){
		dijit.byId("floatingBoxParentContainer").set("href", "assetBookingQueryUser.do?" + dojo.formToQuery('assetForm'));
	}else{
		var bDate = document.getElementById("bookingDate").value;
		if(mode == 1){
			assetBookingModeWeek(bDate);
		}else{
			assetBookingModeClass(bDate);
		}
	}
	nbgDialogClose();
}
function assetQuery(dn, key){
	dojo.xhrPost({ 
		url: "assetQuery.do",
		content: {dn: dn, key: key},
		load: function(response, ioArgs) {
			document.getElementById("assetSpan").innerHTML = response;
		}
	});
}
//===上傳照片===
function assetUploadForm(quota){
	eipDialogPopup("fileUploadForm.do?uploadQuota="+quota+"&jscript=eipFileUpload('assetUpload','"+quota+"')", "上傳附件");
}

// 打開週期預約
function operateCycle(element) {
	if (element.checked) {
		$("#assetCycleContentPane").show();
		
		let hiddenCycleType = '<input type="hidden" id="cycleType" name="cycleType" value="0">';
		$("#hasCycleType").html(hiddenCycleType);
	} else {
		$("#assetCycleContentPane").hide();
		$("#hasCycleType").html("");
	}
}
// 打開週期預約
function openAssetCycle(e, bookingDate) {
	dojoAjaxHref("assetCycleEdit.do?cycleMode="+e.value+"&cycleStart=" + bookingDate, "assetCycleContentPane");
}
// 刷新課表設定預覽時間
function refreshAssetPreview() {
	dojoAjaxHref("assetPreview.do?"+ dojo.formToQuery('classSetting'), "assetPreviewContentPane");
}