// Same four edge strips and offset convention as the WebGL 2 fallback.
struct Surface {
    panel: vec2f,
    edge: vec2f,
    rect: vec4f,
    cover: vec4f,
    depth: vec2f,
}
@group(0) @binding(0) var<uniform> rim: Surface;
@group(0) @binding(1) var bilinear: sampler;
@group(0) @binding(2) var wallpaper: texture_2d<f32>;
@group(0) @binding(3) var offsets: texture_2d<f32>;

struct Vertex {
    @builtin(position) position: vec4f,
    @location(0) uv: vec2f,
}

@vertex fn vs(@builtin(vertex_index) vertex: u32, @builtin(instance_index) side: u32) -> Vertex {
    var p = vec2f(f32(vertex & 1u), f32(vertex >> 1u));
    if side < 2u {
        p.y = p.y * rim.edge.y + f32(side) * (1.0 - rim.edge.y);
    } else {
        p.y = mix(rim.edge.y, 1.0 - rim.edge.y, p.y);
        p.x = p.x * rim.edge.x + f32(side - 2u) * (1.0 - rim.edge.x);
    }
    let xy = (rim.rect.xy + p * rim.rect.zw) / rim.panel;
    return Vertex(vec4f(xy * vec2f(2, -2) + vec2f(-1, 1), 0, 1), p);
}

@fragment fn fs(input: Vertex) -> @location(0) vec4f {
    let map = textureSampleLevel(offsets, bilinear, input.uv, 0);
    if map.b == 0.0 { discard; }
    let delta = (map.rg * 255.0 - 128.0) / 127.0;
    let screen = rim.rect.xy + input.uv * rim.rect.zw;
    let uv = (screen + delta * rim.depth - rim.cover.xy) / rim.cover.zw;
    let rgb = textureSampleLevel(wallpaper, bilinear, uv, 0).rgb;
    return vec4f(rgb * map.b, map.b);
}
