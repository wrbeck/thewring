
CHAR_STATE_STANDING = 1;
CHAR_STATE_SHUFFLING = 2;
CHAR_STATE_RAPPELING = 3;


class Char extends Object360 {

	constructor(scene, x, y, alt = 1, head = "chars (headFaceRear)", tile = "chars (bodyTallRear)", scale = 1){
		let animated = true;
		super(scene, x, y, alt, tile, scale, animated);

		this.head = scene.add.sprite(x,y, "sprites", head);
		ZEP.toAction(this.head);
		this.head.setOrigin(.5, 1);
		this.headOffset = {x: 0, y: -13}

		this.velocity = new Phaser.Math.Vector3();
		this.workingV = new Phaser.Math.Vector2();
		this.shipPart = null;
		this.offset = null;


		let shuffle = {
			key: "shuffle",
			frames: this.scene.anims.generateFrameNames('sprites', { prefix: "char-shuffle-", end: 6}),
			delay: 0,
			frameRate: 12,
			timeScale: 1,
			repeat: -1
		}

		this.lookingDir = 0;
		this.trackShipTurn = 0;
		this.trackingTime = 0;
		this.changeDur = 700;
		this.changed = false;

		this.shuffleAnim = this.scene.anims.create(shuffle);

	}


	setState(state){

		return true;
	}



	/* the part that the char "stands on" in the external view of the ship
	*/
	setShipPart(ship, shipPart, offset = {x: 0, y: -10}){
		this.ship = ship;
		this.shipPart = shipPart;
		this.offset = offset;
	}

	setAlpha(){

	}

	updateVisuals(screenX, screenY, scale, depth, rot = 0, distFac = 1){
	}

	updateNonCamVisual(){
		let screenX = this.shipPart.body.x;
		let screenY = this.shipPart.body.y;
		let scale = this.shipPart.body.scale;
		this.body.setDepth(this.shipPart.body.depth + 1);
//rotation is different, a sailor moves counter to the swaying
// 		this.body.rotation = this.shipPart.body.rotation;
		this.body.setScale(scale);
		// this.camScale = scale;
		screenX += this.offset.x;
		screenY += this.offset.y;
		this.body.setPosition(screenX, screenY);
		this.setOnScreen();
		this.prevScreenX = screenX;
		this.prevScreenY = screenY;
		this.head.setPosition(this.body.x + this.headOffset.x, this.body.y + this.headOffset.y);
		this.head.setDepth(this.body.depth + 1);
	}

	update(t, dtfac, cycle){
		if(this.scene.mode == SCENE_MODE_ON_FOOT){

			

		} else if(this.scene.mode == SCENE_MODE_RAPPEL){

		} else {
			this.updateNonCamVisual();

			if(this.ship.angularSpeed < -.0025){
				this.trackShipTurn = -1;
				this.trackingTime += this.scene.dt;
			} else if(this.ship.angularSpeed > .0025){
				this.trackShipTurn = 1;
				this.trackingTime += this.scene.dt;
			} else {
				this.trackShipTurn = 0;
				this.trackingTime = 0;
			}

			//switch
			if(!this.changed && this.trackingTime > this.changeDur ){
				this.changed = true;
				this.body.play("shuffle");
			}
		}


		super.update(t, dtfac, cycle);
	}
	
}