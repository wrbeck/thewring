const COMPONENT_ENGINE = 1;
const COMPONENT_GRAPPLER = 2;



class Component {

	constructor(scene, parent){
		this.scene = scene;
		this.name = "component";
		this.parent = parent; // ships should set this
		this.subComponents = {};
		this.repairState = 0; //fully functioning
		this.errorMsg = "";
		this.vis = null; //visual sprite position props, used by ship.js
		this.props = null; //properties affecting gameplay
		this.body = null;
		this.spriteMode = "left";
		this.active = false;
	}

	reset(){
		this.active = false;
	}

	/*
	*/
	init(config){
console.log("Initializing " + config.name);
		this.name = config.name;

		let props = Usables[this.name];

		if(props === undefined){
			this.props = {};
			this.repairState = 1;
		}
		else {
			this.props = JSON.parse(JSON.stringify(props));
			//we make sure that if the current repair state, which is a pointer to props.repairStates array,
			//is pointer to an array that is't that long, we point to the last state
			if(config.repairState > this.props.repairStates.length -1) config.repairState = this.props.repairStates.length -1;
			this.repairState = config.repairState;
		}

		this.createBody(config);
		this.active = true;
	}


	createBody(config){
		let vis = Usables[config.name].vis;
		if(typeof vis == "undefined") return;
		let img = this.scene.add.image(0, 0, "sprites", vis.center.frame);
		ZEP.toAction(img);
		this.body = img;
		this.vis = vis;
	}


	
	repair(items = []){
		if(this.repairState == 0){
			this.errorMsg = "Component does not need repair.";
			return false;
		}

		//check for items
		for(let i=0;i<items.length; i++){

		}
	}

	update(){

	}


	updateVisuals(c){
		if(c.modeChange){
			let frame = this.vis[c.mode].frame;
			this.body.setFrame(frame);
			if(c.flip > 0) this.body.flipX = true;
			else this.body.flipX = false;
		}
		this.body.setDepth(c.depth + this.vis.depth * c.dir);
		this.body.rotation = c.rot;
		this.body.setScale(c.scale * c.parentScale);
		let partShift = this.vis.shift * c.scale;
		this.body.setPosition(c.screenX + c.shift * partShift * c.flip + c.flipScale * this.vis[c.mode].offsets.x, c.screenY + c.scale * this.vis[c.mode].offsets.y);
	}
}

