const CFragShaderDayNite = `
#define SHADER_NAME DayNite

precision mediump float;

precision mediump float;

uniform sampler2D uMainSampler;
uniform float uTime;
uniform float uScreenY;
uniform vec2 uTextureSize;

varying vec2 outTexCoord;
varying float outTexId;
varying vec4 outTint;
varying vec2 fragCoord;


float rnd(vec2 Pos){
	return fract(abs(sin(Pos.x * Pos.y * 313.3137539)) * 787.3951263);
}


void main()
{
   vec4 texture = texture2D(uMainSampler, vec2(outTexCoord.x, outTexCoord.y));
	vec4 color = texture;

	float thisColor = texture.r + texture.g + texture.b;

//	vec2 onePixel = vec2(1.0, 1.0) / uTextureSize;
	vec2 center = vec2(0.5, 0.5);
	vec2 vecToCenter = outTexCoord - center;
	float distToCenter = sqrt(vecToCenter.x * vecToCenter.x + vecToCenter.y * vecToCenter.y);	
	float distRatio = max(0.0, min(1.0, 2.0));
	
	float gray = dot(color.rgb, vec3(0.359, 0.487, 0.314)); //NTSC gray scale vector: (0.299, 0.587, 0.114));
	color = vec4(vec3(gray), 1.0);

	vec4 niteColor = vec4(color.r * .2, color.g * .3, color.b, texture.a);


    gl_FragColor = niteColor * distRatio +  texture * ( 1.0 - distRatio);
}
`;





/*
	CONTOURS
*/
class FXDayNite extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline
{
    constructor (game)
    {
        super({
            game,
            shaders: [
                {
                    name: 'FXNite',
                    fragShader: CFragShaderDayNite,
                    uniforms: [
						'uProjectionMatrix',
						'uMainSampler',
						'uTime',
						'uCenterY'
					]
                }
            ]
        });

        this._speed = 0.0005;
    }

    onPreRender (){
        this.set1f('uTime', this.game.loop.time);
        this.set1f('uScreenY', this.game.altScreenY);
		this.set2f("uTextureSize", game.config.width, game.config.height);
	}

}