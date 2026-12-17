module check(input clk, reset, a, output ok);
  wire pulse;
  reg previous, expected;
  dut impl(clk,reset,a,pulse);
  always @(posedge clk) begin
    previous <= reset ? 1'b0 : a;
    expected <= reset ? 1'b0 : ({previous,a} == 2'b01);
  end
  assign ok = (pulse == expected);
endmodule
