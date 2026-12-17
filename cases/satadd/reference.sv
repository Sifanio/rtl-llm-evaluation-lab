module dut(input [3:0] a, b, output [3:0] y);
  wire [4:0] sum = {1'b0,a} + {1'b0,b};
  assign y = sum[4] ? 4'hf : sum[3:0];
endmodule
