import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const TaxType = () => {
  const config = {
    tableName: 'TaxType',
    title: 'Tax Type',
    singularTitle: '',
    codePrefix: 'TaxtT',
    codeField: 'TaxTypeCode',
    nameField: 'TaxType',
    placeholder: 'e.g., '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default TaxType;