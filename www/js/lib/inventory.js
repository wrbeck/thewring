/*
	Inventory should be JSON object with top-level named objects corresponding to category tabs:

	{
		"category1": [ array of items],
		"category2": [ array of items],
		"category3": [ array of items]
	}

	items need to have .name that is unique across whole inventory, so only 1 "iron_ore" or "fast_engine";

	where as the inventory is a player's or shop's or other's subset of items in their possession ...

	masterCatalog is the JSON object whose top-level named objects are the data and descriptions for
	what things are in the game world.

*/

class Inventory {

	constructor(invObj, masterCatalog, config = {}){
		let defaultConfig = {
			elementID: "zepInv",
			tabsContainerClass: "zepPanelTabs",
			panelsContainerClass: "zepPanels",
			panelTemplateID: "zepPanel",
			itemTemplateID: "zepItem",
			tabClass: "zepPanelTab",
			panelClass: "zepPanel",
			itemSpotClass: "zepItemSpot",
			itemClass: "zepItem",
			itemNameProp: "name",
			itemsPerPanel: 48,
			propsToSelectorMap: {
				icon: (el, icon)=>{ let img = el.querySelector("img"); img.src = "assets/icons/" + icon; },
				label: "label",
				count: "span.count"
			},
			categoryLabels: {},
		}

		for (let [key, value] of Object.entries(defaultConfig)) {
			if(typeof config[key] == "undefined"){
				config[key] = value;
			}
		}	

		this.inv = invObj;
		this.categories = Object.keys(this.inv);
		this.cfg = config;
		this.currentPanel = null;
		this.currentTab = null;
		this.invEl = document.getElementById(this.cfg.elementID);

		this.itemProps = Object.keys(this.cfg.propsToSelectorMap);

		this.dragging = false;
		this.dragReady = false;
		this.dragXstart = 0;
		this.dragYstart = 0;
		this.itemStartX = 0;
		this.itemStartY = 0;
		this.clickedItem = null;
		this.itemStartSpot = null;
		this.currentHoverSpot = null;

		this.invEl.addEventListener("mousedown", (e)=>{
			//find item
			let el = e.target;
			while(el && el.className != this.cfg.itemClass){
				el = el.parentNode;
			}
			if(!el || el.className != this.cfg.itemClass) return;

			this.dragReady = true;
			this.dragXstart = e.pageX;
			this.dragYstart = e.pageY;

			this.itemStartX = el.offsetLeft;
			this.itemStartY = el.offsetTop;
			this.clickedItem = el;
			this.itemStartSpot = el.parentNode;
		});

		window.addEventListener("mousemove", (e) => {
			if(!this.dragReady) return;
			let dx = e.pageX - this.dragXstart;
			let dy = e.pageY - this.dragYstart;

			if(this.dragging){
				this.clickedItem.style.left = e.pageX + "px";
				this.clickedItem.style.top = e.pageY +"px";
	
			} else if(Math.abs(dx) > 10 || Math.abs(dy) > 10){
				this.dragging = true;
				this.invEl.appendChild(this.clickedItem);
				this.clickedItem.classList.add("dragging");
			}
		});

		this.invEl.addEventListener("mouseover", (e)=>{
			if(!this.dragging) return;
			if(e.target.classList && e.target.classList.contains(this.cfg.itemSpotClass)){
				if(this.currentHoverSpot != e.target){
					if(this.currentHoverSpot) this.currentHoverSpot.classList.remove("hovering");
					this.currentHoverSpot = e.target;
					this.currentHoverSpot.classList.add("hovering");
				}
			}
		});

		this.invEl.addEventListener('mouseup', (e) => {
			if(!this.dragging) return;
			e.preventDefault();

			this.currentHoverSpot.classList.remove("hovering");
			this.clickedItem.classList.add("dragging");

			//not a spot to drop
			if(!this.currentHoverSpot){
				this.itemStartSpot.appendChild(this.clickedItem);
				this.endDragging();
				return;
			}
			let items = this.currentHoverSpot.getElementsByClassName(this.cfg.itemClass);

			//spot is not empty
			if(items.length){
				this.itemStartSpot.appendChild(this.clickedItem);
				this.endDragging();
				return;
			}

			this.currentHoverSpot.appendChild(this.clickedItem);
			let panelIndex = this.currentHoverSpot.parentNode.parentNode.id.split("panel")[1];
			let startIndex = this.itemStartSpot.getAttribute("data-index");
			let newIndex = this.currentHoverSpot.getAttribute('data-index');
//console.log("putting at " + panelIndex + ", index " + newIndex);
			this.inv[panelIndex][newIndex] = JSON.parse(JSON.stringify(this.inv[panelIndex][startIndex]));
			this.inv[panelIndex][startIndex] = {};
console.log(this.inv[panelIndex]);
			this.endDragging();
		});

		this.fillInv();
	}

	fillInv(){
		for(let cate of this.categories){
			while(this.inv[cate].length < this.cfg.itemsPerPanel) this.inv[cate].push({});
		}
	}

	endDragging(){
		this.clickedItem.style.top = "0";
		this.clickedItem.style.left = "0";
		this.clickedItem.classList.remove("dragging");
		this.dragging = false;
		this.clickedItem = null;
		this.itemStartSpot = null;
		this.currentHoverSpot = null;
		this.dragReady = false;
}

	buildPanels(){
		//build categories from inv top-level objects
		let tabCont = this.invEl.getElementsByClassName(this.cfg.tabsContainerClass)[0];
		let panelCont = this.invEl.getElementsByClassName(this.cfg.panelsContainerClass)[0];
		let panelTemplate = document.getElementById(this.cfg.panelTemplateID);
		for(let cate of this.categories){
			let label = this.cfg.categoryLabels[cate];
			let panel = document.createElement('div');
			panel.id = "panel" + cate;
			let clone = panelTemplate.content.cloneNode(true);
			panel.appendChild(clone);
			panel.classList.add(this.cfg.panelClass);
			let tab = document.createElement("span");
			tab.className = this.cfg.tabClass;
			tab.innerHTML = label;
			tabCont.appendChild(tab);
			panelCont.appendChild(panel);
			tab.PANEL = panel;
			tab.addEventListener("click", (e)=> {this.selectPanel(e)});

			let content = panel.getElementsByClassName("content")[0];

			for(let i=0;i<this.cfg.itemsPerPanel; i++){
				let div = document.createElement("div");
				div.setAttribute("data-index", i);
				div.className = this.cfg.itemSpotClass;
				content.appendChild(div);
			}
		}
	}

	populateInv(){
		let itemTemplate = document.getElementById(this.cfg.itemTemplateID);

		for(let cate of this.categories){
			let set = this.inv[cate];
			let cateEl = document.getElementById("panel" + cate);
			let content = cateEl.getElementsByClassName("content")[0];
			let spots = content.getElementsByClassName(this.cfg.itemSpotClass);
			for(let i=0;i<set.length;i++){
				let item = set[i];
				if(!item.name){
					continue;
				}
				let id = this.createIdForItem(item);
				let itemEl = document.createElement("div");
				let clone = itemTemplate.content.cloneNode(true);
				itemEl.appendChild(clone);
				itemEl.className = this.cfg.itemClass;
				itemEl.id = id;
				spots[i].appendChild(itemEl);
				this.updateItem(item);
			}
		}
	}


	selectPanel(e){
		let tab = e.target;
		if(this.currentPanel){
			this.currentPanel.style.display = "none";
		}
		if(this.currentTab){
			this.currentTab.classList.remove("selected");
		}
		this.currentTab = tab;
		this.currentPanel = tab.PANEL;
		this.currentPanel.style.display = "block";
		this.currentTab.classList.add("selected");
	}


	regularizeStrAsId(str){
		return str.replace(/[^a-zA-Z0-9]/g, "");
	}

	createIdForItem(item, prefix = "item"){
		let name = item[this.cfg.itemNameProp];
		return prefix + name;
	}


	updateItem(item){
		let id = this.createIdForItem(item);
		let itemEl = document.getElementById(id);
		for(let prop of this.itemProps){
			let mapping = this.cfg.propsToSelectorMap[prop];
			if(typeof mapping == "string"){
				let el = itemEl.querySelector(mapping);
				if(el){
					el.innerHTML = item[prop];
				}
			}
			//function
			else {
				mapping(itemEl, item[prop]);
			}
		}
	}

	incInvItem(){

	}


	removeFromInv(){

	}

}