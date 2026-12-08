class Hoister {

	constructor(scene, ui){

		this.scene = scene;
		this.ui = ui;

		this.hoistSet = [];
		let x = game.config.halfWidth + 250;
		let y = game.config.halfHeight - 100;
		this.mask = scene.add.rectangle(0, 0, ZEP.zoom * game.config.width, ZEP.zoom * game.config.height, 0x000000);
		this.mask.alpha = .5;
		this.hoistSet.push(this.mask);
		this.winchBase = scene.add.image(x,y,"sprites", "compass (winchTotal)");
		this.hoistSet.push(this.winchBase);
		this.rope = scene.add.image(x + 52, y -160,"sprites", "compass (rope)");
		this.hoistSet.push(this.rope);
		this.winchTop = scene.add.image(x, y - 46,"sprites", "compass (winchTop)");
		this.hoistSet.push(this.winchTop);
		this.winchHandle = scene.add.image(x, y -57,"sprites", "compass (winchHandle)");
		this.winchHandleLen = 76 * 2;
		this.minDragLen = 40 * 40;
		this.winchHandle.setOrigin(.05, .5);
		this.hoistSet.push(this.winchHandle);
		this.winchGrip = scene.add.image(x + this.winchHandleLen - 2, y - 14,"sprites", "compass (winchGrip)");
		this.winchGrip.setOrigin(.5, .8);
		this.hoistSet.push(this.winchGrip);
		this.hide();

		this.centerX = x;
		this.centerY = y;

		this.winchGrip.setInteractive();
		this.winchGrip.on("pointerdown", (ptr) =>{
//			if(this.scene.mode !== SCENE_MODE_SHIP_HOIST) return
			this.winchStart.x = this.winchHandle.x;
			this.winchStart.y = this.winchHandle.y;
			this.winchAt.x = ptr.worldX;
			this.winchAt.y = ptr.worldY;
			this.winching = true;
		});

		this.scene.input.on("pointermove", (ptr) =>{
			if(!this.winching) return;
			this.winchAt.x = ptr.worldX;
			this.winchAt.y = ptr.worldY;
		});

		this.scene.input.on("pointerup", ()=>{
			if(this.winching) this.winching = false;
		});

		this.winchV = new Phaser.Math.Vector2();
		this.rotationStages = [-3.14, -1.57, 0, 1.57, 3.14];
		this.rotationStage = 1; // only use 0,1,2,3

		this.reset();
	}


	reset(){
		this.rope.setPosition(this.centerX + 52, this.centerY - 320);
		this.winchHandle.setPosition(this.centerX, this.centerY - 57);
		this.winchGrip.setPosition(this.centerX + this.winchHandleLen -2, this.centerY -14);
		this.winchStart = {x: 0, y: 0}
		this.winchAt = {x: 0, y: 0}
		this.winching = false;
		this.winchPrevAngle = .1;
		this.winchAngle = 0;
		this.hoistStep = 0;
		this.hoistStepsPerSailCall = 2;
		this.placeHandle();
	}


	hide(){
		for(let i of this.hoistSet){
			i.setVisible(false);
		}
	}


	show(){
		this.reset();
		for(let i of this.hoistSet){
			i.setVisible(true);
			i.setScale(2);
		}
	}


	placeHandle(){
		this.winchHandle.rotation = this.winchAngle;
		let x = Math.cos(this.winchAngle) * this.winchHandleLen;
		let y = Math.sin(this.winchAngle) * this.winchHandleLen;
		this.winchGrip.setPosition(this.winchHandle.x + x, this.winchHandle.y + y - 10);
	}

	checkRotation(){
		let min = this.rotationStages[this.rotationStage];
		let max = this.rotationStages[this.rotationStage + 1];
		if(this.winchAngle > min && this.winchAngle < max){
			this.rotationStage++;
			if(this.rotationStage >this.hoistStepsPerSailCall) this.rotationStage = 0;
			this.hoistStep++;
			if(this.hoistStep == this.hoistStepsPerSailCall){
				this.ui.hoistOneNotch();
				this.hoistStep = 0;
			}
		}
	}
	

	update(t, dtfac){
		this.winchV.copy(this.winchAt);
		this.winchV.subtract(this.winchStart);
		let len = this.winchV.lengthSq();

		if(len < this.minDragLen){
			return;
		}
		this.winchAngle = Math.atan2(this.winchV.y, this.winchV.x);
		
		let dA = this.winchAngle - this.winchPrevAngle;
		//check cross - + PI
		if(this.winchAngle < -1.57 && this.winchPrevAngle > 1.57){
			dA = Math.PI * 2 + this.winchAngle - this.winchPrevAngle;
		}
		else if(dA < -.01){
			return;
		}

		this.winchPrevAngle = this.winchAngle;
		let linMotion = .5 * this.winchHandleLen * dA * dtfac / (Math.PI * 2);
		this.rope.y += linMotion;
		this.placeHandle();

		this.checkRotation();
	}


}