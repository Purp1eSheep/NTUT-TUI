/**************************************
 *           非同步處理
 **************************************/

/**
 * 取得request元件
 */
function createRequest() {
	try{
		request = new XMLHttpRequest();
	}
	catch (tryMS){
		try{
			request = new ActiveXObject("Msxml2.XMLHTTP");
		}
		catch (otherMS) {
			try{
				request = new ActiveXObject("Microsoft.XMLHTTP");
			}
			catch (failed){
				request = null;
			}
		}
	}
	
	return request;
}

/**
 * 取得所選的系所
 */
function getDetail() {
	request = createRequest();	// 取得Request物件
	var value = "";
	if (request == null){
		alert("Unable to create request");
		return;
	}
	
    var obj = document.getElementById("sel");
    for(var i=0;i<obj.options.length;i++){
        if(obj.options[i].selected){
            value += obj.options[i].value + ",";  
        }
    }
	
	value=value.substring(0, value.length-1);
  	var params = "sel=" + value;
	request.open("POST", "ChooseCls.do?" + params, true);
	request.onreadystatechange = displayDetails;
	request.send(null);
}

/**
 *  
 */
function displayDetails(selName) {
	if (request.readyState == 4) {
		if (request.status == 200) {
			detailDiv = document.getElementById("subtable");
			detailDiv.innerHTML = request.responseText;
		}
	}
}

/**
 * 顯示單位下的教師於前端
 */
function displayThrDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
	      detailDiv = document.getElementById("selThr");
	      detailDiv.innerHTML = request.responseText;
	    }
	}
}

/**
 * 取得某單位下的所有教師
 */
function getTeacherDetail(op) {
	var value = "";
	request = createRequest();
	
	if (request == null){
		alert("Unable to create request");
		return;
	}
	
	var obj = document.getElementById("sel2");
	
    for(var i=0;i<obj.options.length;i++){
        if(obj.options[i].selected){
            value += obj.options[i].value + ",";  
        }
    }
    
    value=value.substring(0, value.length-1);
	
	//var value = document.getElementById("sel2").value;
	var rHourObj = document.getElementById("rHour");
	
	var rHour = "";
	if (rHourObj != null)
	    rHour = document.getElementById("rHour").value;

	request.open("POST", "ChooseTeacher.do?sel=" + value + "&rHour=" +  rHour + "&op=" + op, true);
	request.onreadystatechange = displayThrDetails;
	request.send(null);
}

/**
 * 處理saveTeacher()的結果
 */
function displaySaveSuccess() {
	if (request.readyState == 4) {
		if (request.status == 200) {
			
			params = request.responseText.split(";");
			id = params[0];
			flag = params[1];
			errMsg = params[2];
			if (flag == "0"){
				alert(errMsg);
			}
		    else{
		    	detailDiv = document.getElementById("showSuccess");
			     detailDiv.innerHTML = request.responseText;
			      alert('儲存成功');
		    }
			
	      
	    }
	}
}

/**
 * 儲存課程所分配的教師
 */
function saveTeacher() {
	request = createRequest();
	var teacher;
	var hour;
	if (request == null){
		alert("Unable to create request");
		return;
	}
	var sbjNum = document.getElementById("sbjNum").value;
	var thrOptions = document.getElementById("teacher");
	var hourOptions = document.getElementById("hour");
	teacher = setThrStr(thrOptions);
	hour = setHourStr(hourOptions);
	request.open("POST", "SaveTeacher.do?sbjNum=" + sbjNum + "&teacher=" + escape(teacher) + "&hour=" + escape(hour), true);
	request.onreadystatechange = displaySaveSuccess;
	request.send(null);
}

function setThrStr(thrOptions){
	var size = thrOptions.length;
	var thrStr;
	for (i=0; i<size; i++){
		if (i==0){
			thrStr = thrOptions[i].text;
		}
		else{
			thrStr += ("," + thrOptions[i].text);
		}
	}
	return thrStr;
}

function setHourStr(hourOptions){
	var size = hourOptions.length;
	var hourStr;
	for (i=0; i<size; i++){
		if (i==0){
			hourStr = hourOptions[i].text;
		}
		else{
			hourStr += ("," + hourOptions[i].text);
		}
	}
	return hourStr;
}

/**
 * 處理getThrCurrDetail()的結果
 */
function displayThrCurrDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
	      detailDiv = document.getElementById("thrCurrTable");
	      detailDiv.innerHTML = request.responseText;
	    }
	}
}

/**
 * 取得某位老師所上的課程
 */   
function getThrCurrDetail(sbjNum) {
  request = createRequest();
    
    if (request == null){
        alert("Unable to create request");
        return;
    }
    var value = document.getElementById("thrSel").value;
    
    var url = "ChooseThrCurr.do?sbjNum=" + escape(sbjNum) + "&staffCode=" + escape(value);
    
    request.open("POST", url, true);
    request.onreadystatechange = displayThrCurrDetails;
    request.send(null);
}

/**
 * 處理getClassTimeDetail()的結果
 */
function displayClassTimeDetails() {
    if (request.readyState == 4) {
        if (request.status == 200) {
          detailDiv = document.getElementById("sbjTime");
          detailDiv.innerHTML = request.responseText;
        }
    }
}

/**
 * 取得某位老師所上的課程
 */   
function getClassTimeDetail() {
    request = createRequest();
    
    if (request == null){
        alert("Unable to create request");
        return;
    }
    var cUnitNum = document.getElementById("clsTimeSel").value;
    
    var url = "ChooseClsTime.do?cUnitNum=" + escape(cUnitNum);
    
    request.open("POST", url, true);
    request.onreadystatechange = displayClassTimeDetails;
    request.send(null);
}

/**
 * 
 */
function displayTimeDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
			params = request.responseText.split(";");
			id = params[0];
			flag = params[1];
			errMsg = params[2];
			if (flag == "0"){
				alert(errMsg);
			}
			else{
			  count = document.getElementById("rhoured").value;
		      detailDiv = document.getElementById("reloadTime");
		      detailDiv.innerHTML = request.responseText;
			}
	    }
	}
}

/**
 * 
 * @param sbjNum
 * @param currCName
 * @param cUnitNum
 * @param rhour
 */   
function getReloadTimeDetail(sbjNum, currCName, cUnitNum, rhour) {
    request = createRequest();
    
    if (request == null){
        alert("Unable to create request");
        return;
    }
    
    var params = "sbjNum=" + escape(sbjNum) + "&currCName=" + escape(currCName) + "&cUnitNum=" + escape(cUnitNum) + "&rhour=" + rhour;
    var url = "ReloadTime.do?" + params;
    request.open("POST", url, true);
    request.onreadystatechange = displayTimeDetails;
    request.send(null);
}

var sDay    = "";   // 是用字串連接
var sPeriod = "";   // 是用字串連接
/**
 * 取得已選的時間
 */
function getSbjTime(){
	var cell = "";
	for (var i=1; i<14; i++){
		for (var j=0; j<7; j++){
			cell = document.getElementById("spanId" + j + "_" + i ).innerHTML;
			if (cell=="V"){
				sDay += (j + ",");
				sPeriod += (i + ",");
			}
		}
	}
	if (sDay.length>0){
		sDay = sDay.substring(0, sDay.length-1);
		sPeriod = sPeriod.substring(0, sPeriod.length-1);
	}
}

/**
 * 當要儲存時, 檢查要送出的時間是否與原來設定的時間相同
 */
function checkSelTime(){
	if (origSDay == sDay && origSPeriod == sPeriod){
		return true;
	}
	
	return false;
}

var rhour;

/**
 *  處理getSaveTimeDetail()的結果
 */
function displaySaveTimeDetails() {
	var res1Text;
	var res3Text;
	var div1Text;
	var div1S;
	var div1E;
	var div1SubText;
	var div3Text;
	var div3S;
	var div3E;
	var div3SubText;
	if (request.readyState == 4) {
		if (request.status == 200) {
			params = request.responseText.split(";");
			id = params[0];
			flag = params[1];
			errMsg = params[2];
			if (flag == "0"){
				alert(errMsg);
			}
			else{
			  alert('儲存成功!');
			  
		      detailDiv1 = document.getElementById("sbjTime");
		      detailDiv3 = document.getElementById("thrCurrTable");
		      res1Text = request.responseText;
		      res3Text = request.responseText;
		      
		      div3S = res3Text.search("<div id=\"sbjTime\">");
		      div3E = res3Text.search("</div>") + 6;
		      div3SubText = res3Text.substring(div3S, div3E);
		      div3Text = res3Text.replace(div3SubText, "");
		      
		      div1S = res1Text.search("<div id=\"thrCurrTable\">");
		      div1E = res1Text.search("</div >") + 7;
		      div1SubText = res1Text.substring(div1S, div1E);
		      div1Text = res1Text.replace(div1SubText, "");
		      
		      detailDiv1.innerHTML = div1Text;
		      detailDiv3.innerHTML = div3Text;
		      setOrig(rhour);
			}
	    }
	}
}

/**
 * 儲存所設定的課程時間
 * @param sbjNum   :課號
 * @param cUnitNum :開課單位代號
 * @param divCode  :2011/12/23 加入
 */
function getSaveTimeDetail(sbjNum, cUnitNum, fixRoomNum, divCode) {
    
	var params = "0";
	var staffCode;
	var selectedIndex;
	var useRoomChecked;  // 是否有勾選用教室
	selectedIndex = document.getElementById("thrSel").selectedIndex;
	staffCode = document.getElementById("thrSel").options[selectedIndex].value;
	useRoomChecked = document.getElementById("useRoom").checked;
	
	getSbjTime();
	var checkTimeFlag = checkSelTime();		// 如果是true, 後端servlet就不用處理了
    request = createRequest();
    if (request == null){
        alert("Unable to create request");
        return;
    }
	
    if (!useRoomChecked) // 有無勾選用教室
	    fixRoomNum = null;
		
    params = "sbjNum=" + escape(sbjNum) + "&sDay=" + escape(sDay) + "&sPeriod=" + escape(sPeriod) + "&checkTimeFlag=" + checkTimeFlag + "&cUnitNum=" + cUnitNum + "&staffCode=" + staffCode + "&fixRoomNum=" + fixRoomNum + "&divCode=" + divCode;
    var url = "SaveTime.do?" + params;
    request.open("POST", url, true);
    request.onreadystatechange = displaySaveTimeDetails;
    request.send(null);
    sDay = "";
    sPeriod = "";
	//window.opener.location.reload();
}

var origId = "";		// 前端所觸發table的id
var origRoomName = "";  // 教室名稱  
var origCld = "";       // 註記衝突教室
/**
 * 
 */
function displayShowRoomCondDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
			params = request.responseText.split(";");
			id = params[0];
			flag = params[1];
			errMsg = params[2];
			if (flag == "0"){
				if (origId.substring(0,1) == "4"){
					document.getElementById('span' + origId).innerHTML = origRoomName;
					document.getElementById('span5' + origId.substring(1)).innerHTML = origCld;
				}
				alert(errMsg);
			}
			else{
			  if (origId.substring(0,1) == "4"){
			    alert('刪除成功!');
			  }
		      detailDiv = document.getElementById("showCls");
		      detailDiv.innerHTML = request.responseText;
			}
	    }
	}
}

/**
 * 1.查詢某一時段的教室排課狀態列表, 2.若前端有帶入課號, 則取消該時段課程的上課教室
 * @param sbjNum  :課號
 * @param id	  :表格cell的id
 * @param sday    :上課日
 * @param speriod :上課節次
 * @param cunitNum:開課班級代號
 * @returns {getShowClassCondDetail}
 */
function getShowRoomCondDetail(sbjNum, id, sday, speriod, cUnitNum){
	origId = id;
	var ele = "";
	if (id.substring(0,1) == "4"){
		ele = document.getElementById('span' + id).innerHTML;
		if (ele == "")
			return;
		origRoomName = document.getElementById('span' + id).innerHTML;
		origCld = document.getElementById('span5' + id.substring(1)).innerHTML;
		document.getElementById('span' + id).innerHTML = "";
		document.getElementById('span5' + id.substring(1)).innerHTML = "";
	}
    request = createRequest();
    
    if (request == null){
        alert("Unable to create request");
        return;
    }
    
    var params = null;
	params = "&sday=" + escape(sday) + "&speriod=" + escape(speriod) + "&sbjNum=" + escape(sbjNum) + "&cunitNum=" + escape(cUnitNum);
    if (id.substring(0,1) == "4"){   // 刪除某一課程的教室
    	params += "&delFlag=1";
    }
    else{	// 查詢某一時段的教室排課狀態列表
    	params += "&delFlag=0";
    }
    var url = "ShowRoomCond.do?" + params;
    request.open("POST", url, true);
    request.onreadystatechange = displayShowRoomCondDetails;
    request.send(null);
}

var svRmId;

/**
 * 處理getSaveRoomDetail()回應
 */
function displaySaveRoomDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
			params = request.responseText.split(";");
			id = params[0];
			flag = params[1];
			errMsg = params[2];
			if (flag == "0"){
				if (svRmId.substring(0,1) == "4"){
					document.getElementById('span' + svRmId).innerHTML = svOrigRoomName;
					document.getElementById('span5' + svRmId.substring(1)).innerHTML = svOrigCld;
				}
				alert(errMsg);
			}
			else{
				alert('新增成功!');
		        detailDiv = document.getElementById("showCls");
		        detailDiv.innerHTML = request.responseText;
			}
	    }
	}
}

/**
 * 儲存課程教室
 * @param cRoomNum :教室代碼
 * @param sbjNum   :課號
 * @param sday     :上課日
 * @param speriod  :上課節次
 */
function getSaveRoomDetail(cRoomNum, sbjNum, sday, speriod, id) {
	svRmId = id;

    request = createRequest();
    
    if (request == null){
        alert("Unable to create request");
        return;
    }
    
    var params = "croomNum=" + escape(cRoomNum) + "&sbjNum=" + escape(sbjNum) + "&sday=" + escape(sday) + "&speriod=" + escape(speriod);
    var url = "SaveRoom.do?" + params;
    request.open("POST", url, true);
    request.onreadystatechange = displaySaveRoomDetails;
    request.send(null);
}


/**
 * 
 * @returns {String}
 */
function setupId(){
	var cell;
	var timeCondStr = "";
	for (var i=1; i<14; i++){
		for (var j=0; j<7; j++){
			cell = document.getElementById("span" + j + "_" + i).innerHTML;
			if (cell == "V"){
				timeCondStr += (j + "_" + i + " ");
			}
		}
	}
	return timeCondStr;
}
/**
 * 處理getSearchRoomDetail()的回應
 */
function displaySearchRoomDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
			params = request.responseText.split(";");
			id = params[0];
			flag = params[1];
			errMsg = params[2];
			
			if (flag == "0"){
				alert(errMsg);
			}
			else{
		      detailDiv = document.getElementById("showCandRoom");
		      detailDiv.innerHTML = request.responseText;
			}
	    }
	}
}

/**
 * 查詢以勾選的時段裡可以排課的教室
 */
function getSearchRoomDetail() {
	var timeCondStr = setupId();
	var radio = document.getElementsByName("selCond");
	var len = radio.length;
	var chk = false;
	var i = 0;
	for (i=0; i<len; i++){
		chk = document.getElementById("radio" + i).checked;
		if (chk == true){
			break;
		}
	}
    request = createRequest();
    
    if (request == null){
        alert("Unable to create request");
        return;
    }
    
    var params = "timeCondStr=" + escape(timeCondStr) + "&radioSel=" + i;
    var url = null;
    if (i == 0)
    	url = "ShowCandRoomAll.do?" + params;   // 全部條件
    else if (i == 1)
    	url = "ShowCandRoomAny.do?" + params;	// 任一條件
    request.open("POST", url, true);
    request.onreadystatechange = displaySearchRoomDetails;
    request.send(null);
}

/**
 * 處理getSaveAdditionDetail()執行過的結果
 */
function displaySaveAdditionDetails() {
	var params = new Array();
	var id;
	var flag;
	var errMsg;
	if (request.readyState == 4) {
		if (request.status == 200) {
			params = request.responseText.split(";");
			id = params[0];
			flag = params[1];
			errMsg = params[2];
			if (flag == "0"){
				alert(errMsg);
				if (id.substring(0, 1) == "5")
					window.close();
			}
		    else{
		    	setCellValueT(id);
		    	if (id.substring(0, 1) == "5")
					window.close();
		    }
	    }
	}
}

/**
 * 儲存課程附加的其他功能
 * @param sbjNum   :課號
 * @param id       :前端table cell的id
 * @param colValue :cell內的值
 */ 
function getSaveAdditionDetail(sbjNum, id, colValue) {
    request = createRequest();
    
    if (request == null){
        alert("Unable to create request");
        return;
    }
    
    var params = "sbjNum=" + escape(sbjNum) + "&id=" + escape(id) + "&colValue=" + escape(colValue);
    var url = "SaveAddition.do?" + params;
    request.open("POST", url, true);
    request.onreadystatechange = displaySaveAdditionDetails;
    request.send(null);
}

/**
 * 顯示getCurrConDetail()的結果
 */
function displayCurrCondDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
			params = request.responseText.split(";");
			id = params[0];
			flag = params[1];
			errMsg = params[2];
			
			if (flag == "0"){
				alert(errMsg);
			}
			else{
				detailDiv = document.getElementById("sbjTime");
				detailDiv.innerHTML = request.responseText;
			}
	    }
	}
}

/**
 * 查詢每個時段的課程條件
 */   
function getCurrCondDetail(cndno) {
    request = createRequest();
    if (request == null){
        alert("Unable to create request");
        return;
    }
    
    var params = "cndno=" + escape(cndno);
    var url = "ShowCurrCond.do?" + params;
    request.open("POST", url, true);
    request.onreadystatechange = displayCurrCondDetails;
    request.send(null);
}

/**
 * 
 */
function displayTimeCurrCondDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
			detailDiv = document.getElementById("sbjTxtAra");
			detailDiv.innerHTML = request.responseText;
	    }
	}
}

/**
 * 
 */
function displayDepDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
			detailDiv = document.getElementById("selDep");
			detailDiv.innerHTML = request.responseText;
	    }
	}
}



/**
 * 學年度和學期修改時重新查詢Dep
 */   
function getDepDetail() {
    request = createRequest();
    if (request == null){
        alert("Unable to create request");
        return;
    }
    
    var url = "ShowDep.do";
    request.open("POST", url, true);
    request.onreadystatechange = displayDepDetails;
    request.send(null);
}

/**
 * 2011,12,06
 * 顯示衝堂教室的班級和課程名稱
 */
function displayCldClassCurrNameDetails() {
    if (request.readyState == 4) {
        if (request.status == 200) {
            detailDiv = document.getElementById("cldClassCurrName");
            detailDiv.innerHTML = request.responseText;
        }
    }
}

/**
 * 2011,12,06
 * 取得衝堂教室的班級和課程名稱
 */   
function getCldClassCurrNameDetail(cRoomNum, sDay, sPeriod) {
    request = createRequest();
    if (request == null){
        alert("Unable to create request");
        return;
    }
    
	var params = "sDay=" + sDay + "&sPeriod=" + sPeriod + "&cRoomNum=" + cRoomNum;
    var url = "CldClassCurrName.do?" + params;
    request.open("POST", url, true);
    request.onreadystatechange = displayCldClassCurrNameDetails;
    request.send(null);
}

/**
 * 顯示getUseRoomDetail()的結果
 */
function displayUseRoomDetails() {
	if (request.readyState == 4) {
		if (request.status == 200) {
			params = request.responseText.split(";");
			id = params[0];
			flag = params[1];
			errMsg = params[2];
			
			if (flag == "0"){
				alert(errMsg);
			}
			else{
				 detailDiv = document.getElementById("reloadTime");
				 detailDiv.innerHTML = request.responseText;
			}
	    }
	}
}

/**
 * 加入使用教室條件, 重新建立課表
 */   
function getUseRoomDetail(cUnitNum, sbjNum, matCode) {
	    request = createRequest();
	    if (request == null){
	        alert("Unable to create request");
	        return;
	    }
	    
	    var params = "cUnitNum=" + cUnitNum + "&sbjNum=" + sbjNum + "&matCode=" + matCode;
	    var url = "ShowUseRoom.do?" + params;
	    request.open("POST", url, true);
	    request.onreadystatechange = displayUseRoomDetails;
	    request.send(null);

}