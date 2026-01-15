import SalesAreaDataUtils from '../../components/utils/SalesAreaDataUtils';
const SalesDivision = () => {
  const config = {
    tableName: 'SalesDivision',
    title: 'SalesDivision',
    singularTitle: 'SalesDivision',
    codePrefix: 'SalesDivision',
    codeField: 'SalesDivisionCode',
    nameField: 'SalesDivision',
    placeholder: 'e.g., SAN MIGEUL CORP'
  };

  return <SalesAreaDataUtils config={config} />;
};

export default SalesDivision;